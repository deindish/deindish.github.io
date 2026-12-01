// Demo-Backend: speichert alles lokal im Browser.
// Später kommt ein Supabase-Backend mit derselben Schnittstelle dazu.

const KEY = 'dd.demo.v1';
const ME = 'u-me';
const PARTNER = 'u-partner';
const H = 3600 * 1000;

const uid = () => Math.random().toString(36).slice(2, 10);

function seedPosts(now) {
  return [
    {
      id: 'p1', authorId: PARTNER, createdAt: now - 1.5 * H, art: 'ramen', seed: 3,
      caption: 'Regentag = Ramen-Tag. Hab die Brühe seit heute Mittag ziehen lassen 🍜',
      reactions: { '😋': [ME] }, savedBy: [ME], cookedBy: [],
      comments: [
        { id: 'c1', authorId: ME, text: 'Okay, das will ich am Wochenende auch probieren!', createdAt: now - 1.2 * H },
        { id: 'c2', authorId: PARTNER, text: 'Mach unbedingt die Eier am Vorabend 😄', createdAt: now - 1 * H }
      ],
      aiStatus: 'done',
      ai: {
        dish: { de: 'Shoyu-Ramen mit Chashu', en: 'Shoyu ramen with chashu' },
        description: {
          de: 'Japanische Nudelsuppe mit Sojabrühe, geschmortem Schweinebauch, mariniertem Ei, Frühlingszwiebeln und Nori.',
          en: 'Japanese noodle soup with soy broth, braised pork belly, marinated egg, spring onions and nori.'
        },
        time: 90, servings: 2, difficulty: 'medium',
        nutrition: { kcal: 780, protein: 38, carbs: 82, fat: 32 },
        ingredients: {
          de: ['200 g Ramen-Nudeln', '1 l Hühnerbrühe', '4 EL Sojasauce', '2 EL Mirin', '300 g Schweinebauch', '2 Eier', '2 Frühlingszwiebeln', '2 Blätter Nori', '1 Stück Ingwer', '2 Knoblauchzehen'],
          en: ['200 g ramen noodles', '1 l chicken stock', '4 tbsp soy sauce', '2 tbsp mirin', '300 g pork belly', '2 eggs', '2 spring onions', '2 sheets nori', '1 piece ginger', '2 garlic cloves']
        },
        steps: {
          de: ['Schweinebauch rollen und mit Sojasauce, Mirin, Ingwer und Knoblauch etwa 1 Stunde schmoren.', 'Eier 6½ Minuten kochen, abschrecken, schälen und in der Schmorflüssigkeit marinieren.', 'Brühe mit einem Schuss Schmorflüssigkeit abschmecken.', 'Nudeln kochen, in Schalen verteilen und mit heißer Brühe übergießen.', 'Mit Chashu-Scheiben, halbiertem Ei, Frühlingszwiebeln und Nori anrichten.'],
          en: ['Roll the pork belly and braise with soy sauce, mirin, ginger and garlic for about 1 hour.', 'Boil the eggs for 6½ minutes, chill, peel and marinate in the braising liquid.', 'Season the stock with a splash of braising liquid.', 'Cook the noodles, divide into bowls and pour over the hot stock.', 'Top with chashu slices, halved egg, spring onions and nori.']
        }
      }
    },
    {
      id: 'p2', authorId: ME, createdAt: now - 20 * H, art: 'pasta', seed: 11,
      caption: 'Ganz klassisch, aber mit den Tomaten vom Markt.',
      reactions: { '❤️': [PARTNER], '🔥': [PARTNER] }, savedBy: [], cookedBy: [],
      comments: [{ id: 'c3', authorId: PARTNER, text: 'Sieht aus wie bei deiner Oma 😍', createdAt: now - 19 * H }],
      aiStatus: 'done',
      ai: {
        dish: { de: 'Spaghetti al Pomodoro', en: 'Spaghetti al pomodoro' },
        description: {
          de: 'Spaghetti in einer schnellen Sauce aus frischen Tomaten, Knoblauch und Olivenöl, mit Basilikum und Parmesan.',
          en: 'Spaghetti in a quick sauce of fresh tomatoes, garlic and olive oil, finished with basil and parmesan.'
        },
        time: 25, servings: 2, difficulty: 'easy',
        nutrition: { kcal: 560, protein: 18, carbs: 92, fat: 14 },
        ingredients: {
          de: ['250 g Spaghetti', '500 g reife Tomaten', '2 Knoblauchzehen', '3 EL Olivenöl', '1 Handvoll Basilikum', '30 g Parmesan', 'Salz, Pfeffer'],
          en: ['250 g spaghetti', '500 g ripe tomatoes', '2 garlic cloves', '3 tbsp olive oil', '1 handful basil', '30 g parmesan', 'Salt, pepper']
        },
        steps: {
          de: ['Tomaten würfeln, Knoblauch fein schneiden.', 'Knoblauch in Olivenöl anschwitzen, Tomaten dazugeben und 10 Minuten einkochen.', 'Spaghetti in Salzwasser al dente kochen.', 'Nudeln mit etwas Kochwasser in die Sauce geben und schwenken.', 'Mit Basilikum und Parmesan servieren.'],
          en: ['Dice the tomatoes and finely slice the garlic.', 'Sweat the garlic in olive oil, add the tomatoes and simmer for 10 minutes.', 'Cook the spaghetti in salted water until al dente.', 'Toss the pasta into the sauce with a little cooking water.', 'Serve with basil and parmesan.']
        }
      }
    },
    {
      id: 'p3', authorId: PARTNER, createdAt: now - 27 * H, art: 'bowl', seed: 5,
      caption: 'Mittagspause im Büro, diesmal selbst gemacht 💪',
      reactions: { '😋': [ME] }, savedBy: [], cookedBy: [],
      comments: [],
      aiStatus: 'done',
      ai: {
        dish: { de: 'Bowl mit Quinoa, Avocado und Kichererbsen', en: 'Quinoa bowl with avocado and chickpeas' },
        description: {
          de: 'Frische Bowl mit Blattsalat, Quinoa, Kirschtomaten, Avocado und gerösteten Kichererbsen, dazu ein Joghurt-Dressing.',
          en: 'Fresh bowl with leafy greens, quinoa, cherry tomatoes, avocado and roasted chickpeas with a yoghurt dressing.'
        },
        time: 30, servings: 1, difficulty: 'easy',
        nutrition: { kcal: 610, protein: 22, carbs: 64, fat: 30 },
        ingredients: {
          de: ['60 g Quinoa', '1 Avocado', '100 g Kichererbsen', '6 Kirschtomaten', '1 Handvoll Blattsalat', '3 EL Joghurt', '½ Zitrone', 'Paprikapulver'],
          en: ['60 g quinoa', '1 avocado', '100 g chickpeas', '6 cherry tomatoes', '1 handful leafy greens', '3 tbsp yoghurt', '½ lemon', 'Paprika']
        },
        steps: {
          de: ['Quinoa nach Packung kochen und abkühlen lassen.', 'Kichererbsen mit Paprika und Öl in der Pfanne knusprig rösten.', 'Joghurt mit Zitronensaft, Salz und Pfeffer verrühren.', 'Alles in einer Schale anrichten und mit Dressing beträufeln.'],
          en: ['Cook the quinoa according to the packet and let it cool.', 'Roast the chickpeas with paprika and oil in a pan until crisp.', 'Mix the yoghurt with lemon juice, salt and pepper.', 'Arrange everything in a bowl and drizzle with dressing.']
        }
      }
    },
    {
      id: 'p4', authorId: ME, createdAt: now - 50 * H, art: 'pancakes', seed: 8,
      caption: 'Sonntagsfrühstück ☀️',
      reactions: { '😋': [PARTNER] }, savedBy: [PARTNER], cookedBy: [],
      comments: [],
      aiStatus: 'done',
      ai: {
        dish: { de: 'Pancakes mit Beeren und Ahornsirup', en: 'Pancakes with berries and maple syrup' },
        description: {
          de: 'Fluffige amerikanische Pfannkuchen, gestapelt, mit Butter, Blaubeeren, Erdbeeren und Ahornsirup.',
          en: 'Fluffy American-style pancakes stacked with butter, blueberries, strawberries and maple syrup.'
        },
        time: 25, servings: 2, difficulty: 'easy',
        nutrition: { kcal: 520, protein: 12, carbs: 84, fat: 15 },
        ingredients: {
          de: ['200 g Mehl', '2 TL Backpulver', '1 EL Zucker', '250 ml Milch', '1 Ei', '30 g Butter', 'Beeren', 'Ahornsirup'],
          en: ['200 g flour', '2 tsp baking powder', '1 tbsp sugar', '250 ml milk', '1 egg', '30 g butter', 'Berries', 'Maple syrup']
        },
        steps: {
          de: ['Mehl, Backpulver, Zucker und eine Prise Salz mischen.', 'Milch, Ei und geschmolzene Butter unterrühren, nur kurz.', 'Kleine Kellen Teig in einer Pfanne goldbraun backen, wenden, wenn Blasen entstehen.', 'Stapeln und mit Beeren und Ahornsirup servieren.'],
          en: ['Mix flour, baking powder, sugar and a pinch of salt.', 'Briefly stir in milk, egg and melted butter.', 'Cook small ladles of batter in a pan until golden, flipping when bubbles appear.', 'Stack and serve with berries and maple syrup.']
        }
      }
    },
    {
      id: 'p5', authorId: PARTNER, createdAt: now - 74 * H, art: 'shakshuka', seed: 21,
      caption: 'Resteverwertung, aber richtig lecker geworden.',
      reactions: { '🔥': [ME] }, savedBy: [ME], cookedBy: [ME],
      comments: [{ id: 'c4', authorId: ME, text: 'Hab ich gestern nachgemacht, mega!', createdAt: now - 30 * H }],
      aiStatus: 'done',
      ai: {
        dish: { de: 'Shakshuka mit Feta', en: 'Shakshuka with feta' },
        description: {
          de: 'In würziger Tomaten-Paprika-Sauce pochierte Eier, mit Feta und frischen Kräutern, direkt aus der Pfanne.',
          en: 'Eggs poached in a spiced tomato and pepper sauce with feta and fresh herbs, served straight from the pan.'
        },
        time: 30, servings: 2, difficulty: 'easy',
        nutrition: { kcal: 420, protein: 24, carbs: 22, fat: 26 },
        ingredients: {
          de: ['1 Dose Tomaten', '1 rote Paprika', '1 Zwiebel', '2 Knoblauchzehen', '3 Eier', '80 g Feta', '1 TL Kreuzkümmel', 'Petersilie'],
          en: ['1 tin tomatoes', '1 red pepper', '1 onion', '2 garlic cloves', '3 eggs', '80 g feta', '1 tsp cumin', 'Parsley']
        },
        steps: {
          de: ['Zwiebel, Paprika und Knoblauch in Olivenöl weich dünsten.', 'Kreuzkümmel und Tomaten dazu, 10 Minuten köcheln lassen.', 'Mulden formen, Eier hineinschlagen und abgedeckt stocken lassen.', 'Mit Feta und Petersilie bestreuen, mit Brot servieren.'],
          en: ['Soften onion, pepper and garlic in olive oil.', 'Add cumin and tomatoes and simmer for 10 minutes.', 'Make wells, crack in the eggs and cook covered until set.', 'Sprinkle with feta and parsley and serve with bread.']
        }
      }
    }
  ];
}

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}

export class DemoBackend {
  constructor() {
    this.kind = 'demo';
    this.data = load();
    this.listeners = new Set();
  }

  _save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
    } catch (e) {
      const err = new Error('storage-full'); err.cause = e; throw err;
    }
    this.listeners.forEach(fn => fn());
  }

  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  async getSession() { return this.data.session || null; }

  async signIn({ name, email }) {
    this.data.session = { userId: ME, name: (name || 'Alex').trim(), email: email || '' };
    this._save();
    return this.data.session;
  }

  async signOut() { delete this.data.session; this._save(); }

  async reset() { this.data = {}; this._save(); }

  async getCouple() { return this.data.couple || null; }

  async createInvite() {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    this.data.couple = {
      id: 'c-' + uid(), code, createdAt: Date.now(), paired: false,
      members: [{ id: ME, name: this.data.session.name }]
    };
    this._save();
    return this.data.couple;
  }

  // Im Demo-Modus „tritt“ die zweite Person bei, und es gibt Beispielposts.
  async _completePairing() {
    const now = Date.now();
    this.data.couple = {
      ...(this.data.couple || { id: 'c-' + uid(), code: 'DEMO42' }),
      paired: true,
      createdAt: now - 41 * 24 * H,
      members: [{ id: ME, name: this.data.session.name }, { id: PARTNER, name: 'Sam' }]
    };
    this.data.posts = seedPosts(now);
    this._save();
    return this.data.couple;
  }

  async simulatePartnerJoin() { return this._completePairing(); }

  async joinWithCode(code) {
    if (!/^[A-Z0-9]{6}$/.test(String(code).trim().toUpperCase())) throw new Error('code-invalid');
    return this._completePairing();
  }

  async listPosts() {
    return [...(this.data.posts || [])].sort((a, b) => b.createdAt - a.createdAt);
  }

  async getPost(id) { return (this.data.posts || []).find(p => p.id === id) || null; }

  async createPost({ image, caption, wantAi, replyTo }) {
    const post = {
      id: 'p-' + uid(), authorId: ME, createdAt: Date.now(), image, caption: caption || '',
      reactions: {}, savedBy: [], cookedBy: [], comments: [],
      aiStatus: wantAi ? 'pending' : 'off', ai: null, replyTo: replyTo || null
    };
    this.data.posts = [post, ...(this.data.posts || [])];
    if (replyTo) {
      const orig = this.data.posts.find(p => p.id === replyTo);
      if (orig && !orig.cookedBy.includes(ME)) orig.cookedBy.push(ME);
    }
    this._save();
    return post;
  }

  async _update(id, fn) {
    const p = (this.data.posts || []).find(x => x.id === id);
    if (!p) return null;
    fn(p);
    this._save();
    return p;
  }

  toggleReaction(id, emoji) {
    return this._update(id, p => {
      const list = p.reactions[emoji] || (p.reactions[emoji] = []);
      const i = list.indexOf(ME);
      if (i >= 0) list.splice(i, 1); else list.push(ME);
    });
  }

  toggleSaved(id) {
    return this._update(id, p => {
      const i = p.savedBy.indexOf(ME);
      if (i >= 0) p.savedBy.splice(i, 1); else p.savedBy.push(ME);
    });
  }

  async retryAi() { /* im Demo-Modus gibt es keine KI */ }

  async deletePost(id) {
    this.data.posts = (this.data.posts || []).filter(p => p.id !== id);
    this._save();
  }

  addComment(id, text) {
    return this._update(id, p => {
      p.comments.push({ id: 'c-' + uid(), authorId: ME, text, createdAt: Date.now() });
    });
  }
}

export const IDS = { ME, PARTNER };
