// Supabase-Backend: Login per E-Mail-Code, gemeinsame Datenbank, Fotospeicher und Live-Updates.
import { createClient } from './vendor/supabase.js';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const BUCKET = 'photos';
const ms = ts => new Date(ts).getTime();

function friendly(error) {
  const msg = String(error?.message || error || '');
  if (/rate limit|too many|security purposes/i.test(msg)) return new Error('rate-limit');
  if (/error sending|smtp/i.test(msg)) return new Error('mail-failed');
  if (/expired|invalid.*(otp|token)|token.*invalid/i.test(msg)) return new Error('code-wrong');
  if (/code-invalid/.test(msg)) return new Error('code-invalid');
  if (/already-paired/.test(msg)) return new Error('already-paired');
  if (/failed to fetch|network/i.test(msg)) return new Error('offline');
  return error instanceof Error ? error : new Error(msg);
}

async function must(promise) {
  const { data, error } = await promise;
  if (error) throw friendly(error);
  return data;
}

function dataUrlToBlob(dataUrl) {
  const [head, b64] = dataUrl.split(',');
  const mime = head.match(/data:(.*?);/)?.[1] || 'image/jpeg';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export class SupabaseBackend {
  constructor() {
    this.kind = 'supabase';
    this.sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    this.listeners = new Set();
    this.urlCache = new Map();
    this.posts = [];
    this.couple = null;
    this.channel = null;
    this._timer = null;
  }

  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  _emit() {
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this.listeners.forEach(fn => fn()), 250);
  }

  _subscribe(coupleId) {
    if (this.channel?.coupleId === coupleId) return;
    if (this.channel) this.sb.removeChannel(this.channel);
    const ch = this.sb.channel('couple-' + coupleId);
    ch.coupleId = coupleId;
    ch.on('postgres_changes', { event: '*', schema: 'public', table: 'posts', filter: `couple_id=eq.${coupleId}` }, () => this._emit());
    ch.on('postgres_changes', { event: '*', schema: 'public', table: 'couple_members', filter: `couple_id=eq.${coupleId}` }, () => this._emit());
    for (const table of ['comments', 'reactions', 'saves']) {
      ch.on('postgres_changes', { event: '*', schema: 'public', table }, () => this._emit());
    }
    ch.subscribe();
    this.channel = ch;
  }

  // ---------- Anmeldung ----------
  async getSession() {
    const { data } = await this.sb.auth.getSession();
    const s = data.session;
    if (!s) return null;
    const { data: prof } = await this.sb.from('profiles').select('name').eq('id', s.user.id).maybeSingle();
    let name = prof?.name;
    if (!name) {
      name = (localStorage.getItem('dd.pendingName') || s.user.email.split('@')[0]).slice(0, 30);
      await this.sb.from('profiles').upsert({ id: s.user.id, name });
    }
    return { userId: s.user.id, name, email: s.user.email };
  }

  async sendCode(email) {
    await must(this.sb.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname }
    }));
  }

  async verifyCode(email, token, name) {
    const data = await must(this.sb.auth.verifyOtp({ email: email.trim(), token: token.trim(), type: 'email' }));
    const nm = (name || '').trim().slice(0, 30);
    if (nm) await must(this.sb.from('profiles').upsert({ id: data.user.id, name: nm }));
    return data;
  }

  async signOut() {
    if (this.channel) { this.sb.removeChannel(this.channel); this.channel = null; }
    await this.sb.auth.signOut();
  }

  // ---------- Paar ----------
  async getCouple() {
    const { data: s } = await this.sb.auth.getSession();
    const uid = s.session?.user.id;
    if (!uid) return null;
    const mem = await must(this.sb.from('couple_members').select('couple_id').eq('user_id', uid).maybeSingle());
    if (!mem) { this.couple = null; return null; }
    const [couple, members] = await Promise.all([
      must(this.sb.from('couples').select('*').eq('id', mem.couple_id).single()),
      must(this.sb.from('couple_members').select('user_id').eq('couple_id', mem.couple_id))
    ]);
    const ids = members.map(m => m.user_id);
    const profiles = await must(this.sb.from('profiles').select('id,name').in('id', ids));
    this.couple = {
      id: couple.id,
      code: couple.code,
      paired: !!couple.paired_at,
      createdAt: ms(couple.paired_at || couple.created_at),
      members: ids.map(id => ({ id, name: profiles.find(p => p.id === id)?.name || '…' }))
    };
    this._subscribe(couple.id);
    return this.couple;
  }

  async createInvite() { await must(this.sb.rpc('create_invite')); }

  async joinWithCode(code) {
    const c = String(code || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(c)) throw new Error('code-invalid');
    await must(this.sb.rpc('join_couple', { p_code: c }));
  }

  // ---------- Posts ----------
  async _signedUrls(paths) {
    const now = Date.now();
    const missing = paths.filter(p => !(this.urlCache.get(p)?.exp > now + 60000));
    if (missing.length) {
      const data = await must(this.sb.storage.from(BUCKET).createSignedUrls(missing, 6 * 3600));
      for (const d of data) if (d.signedUrl) this.urlCache.set(d.path, { url: d.signedUrl, exp: now + 6 * 3600 * 1000 });
    }
    return p => this.urlCache.get(p)?.url || '';
  }

  async listPosts() {
    if (!this.couple?.id) return [];
    const [posts, reactions, comments, saves] = await Promise.all([
      must(this.sb.from('posts').select('*').eq('couple_id', this.couple.id).order('created_at', { ascending: false }).limit(300)),
      must(this.sb.from('reactions').select('post_id,user_id,emoji')),
      must(this.sb.from('comments').select('*').order('created_at', { ascending: true })),
      must(this.sb.from('saves').select('post_id,user_id'))
    ]);
    const url = await this._signedUrls(posts.map(p => p.image_path));
    this.posts = posts.map(p => {
      const rx = {};
      for (const r of reactions) if (r.post_id === p.id) (rx[r.emoji] ||= []).push(r.user_id);
      return {
        id: p.id,
        authorId: p.author_id,
        createdAt: ms(p.created_at),
        image: url(p.image_path),
        caption: p.caption,
        ai: p.ai,
        aiStatus: p.ai_status,
        replyTo: p.reply_to,
        reactions: rx,
        comments: comments.filter(c => c.post_id === p.id).map(c => ({ id: c.id, authorId: c.author_id, text: c.text, createdAt: ms(c.created_at) })),
        savedBy: saves.filter(s => s.post_id === p.id).map(s => s.user_id),
        cookedBy: [...new Set(posts.filter(x => x.reply_to === p.id).map(x => x.author_id))]
      };
    });
    return this.posts;
  }

  async createPost({ image, caption, wantAi, replyTo }) {
    const path = `${this.couple.id}/${crypto.randomUUID()}.jpg`;
    await must(this.sb.storage.from(BUCKET).upload(path, dataUrlToBlob(image), { contentType: 'image/jpeg', upsert: false }));
    const post = await must(this.sb.from('posts').insert({
      couple_id: this.couple.id,
      image_path: path,
      caption: caption || '',
      ai_status: wantAi ? 'pending' : 'off',
      reply_to: replyTo || null
    }).select().single());
    if (wantAi) {
      // Die KI-Funktion läuft im Hintergrund und trägt das Rezept selbst ein.
      this.sb.functions.invoke('describe-dish', { body: { post_id: post.id } }).catch(() => {});
    }
    return post;
  }

  async retryAi(id) {
    await must(this.sb.from('posts').update({ ai_status: 'pending' }).eq('id', id));
    const { error } = await this.sb.functions.invoke('describe-dish', { body: { post_id: id } });
    if (error) {
      let detail = '';
      try { detail = (await error.context?.json())?.error || ''; } catch { /* ignore */ }
      throw new Error('ai-failed' + (detail ? ': ' + detail : ''));
    }
  }

  async deletePost(id) {
    const p = this.posts.find(x => x.id === id);
    const row = await must(this.sb.from('posts').select('image_path').eq('id', id).single());
    await must(this.sb.from('posts').delete().eq('id', id));
    if (row?.image_path) await this.sb.storage.from(BUCKET).remove([row.image_path]);
    return p;
  }

  async _me() {
    const { data } = await this.sb.auth.getSession();
    return data.session?.user.id;
  }

  async toggleReaction(id, emoji) {
    const uid = await this._me();
    const has = this.posts.find(p => p.id === id)?.reactions[emoji]?.includes(uid);
    if (has) await must(this.sb.from('reactions').delete().match({ post_id: id, user_id: uid, emoji }));
    else await must(this.sb.from('reactions').insert({ post_id: id, emoji }));
  }

  async toggleSaved(id) {
    const uid = await this._me();
    const has = this.posts.find(p => p.id === id)?.savedBy.includes(uid);
    if (has) await must(this.sb.from('saves').delete().match({ post_id: id, user_id: uid }));
    else await must(this.sb.from('saves').insert({ post_id: id }));
  }

  async addComment(id, text) {
    await must(this.sb.from('comments').insert({ post_id: id, text }));
  }
}
