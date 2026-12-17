// The game as it came from the artifact, changed only by the formatter and by checking cheat codes against hashes, so
// the port starts from behavior that works. Later commits move its parts into typed modules under src/game/ and shrink
// this file.
import {ALL_FROGS_HASH, GOD_FROG_HASH, isCheat} from "./cheats.ts";

export function initFrogs()
{
	const FOODT = 6,
		WMAX = 12,
		VW = 15,
		VH = 11,
		DAYLEN = 12,
		NIGHT = 6,
		CH = 9,
		MAXDX = 40,
		MAXDY = 28;
	let ZW = 15,
		ZH = 11,
		T0 = 44;
	const DIRS =
	{
		up: [0, -1],
		down: [0, 1],
		left: [-1, 0],
		right: [1, 0],
	};
	const ANG =
	{
		up: 0,
		right: Math.PI / 2,
		down: Math.PI,
		left: -Math.PI / 2,
	};
	const SEASONS = ["Spring", "Summer", "Fall", "Winter"];
	const SLOTS = [
		{
			name: "Pip",
			body: "#57c84d",
			dark: "#25602a",
			belly: "#c9f0a8",
			keys:
			{
				w: "up",
				a: "left",
				s: "down",
				d: "right",
				" ": "hop",
				q: "tongue",
				e: "croak",
			},
			hint: "<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> step<br><kbd>Space</kbd> hop <kbd>Q</kbd> tongue <kbd>E</kbd> croak",
		},
		{
			name: "Poppy",
			body: "#f28a36",
			dark: "#8a3f12",
			belly: "#ffd9a8",
			keys:
			{
				ArrowUp: "up",
				ArrowLeft: "left",
				ArrowDown: "down",
				ArrowRight: "right",
				Enter: "tongue",
				ShiftRight: "hop",
				Backspace: "croak",
			},
			hint: "<kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> step<br><kbd>Right Shift</kbd> hop <kbd>Enter</kbd> tongue <kbd>Backspace</kbd> croak",
		},
		{
			name: "Fig",
			body: "#b06ad9",
			dark: "#55246f",
			belly: "#ecd5f8",
			keys:
			{
				i: "up",
				j: "left",
				k: "down",
				l: "right",
				p: "hop",
				u: "tongue",
				o: "croak",
			},
			hint: "<kbd>I</kbd><kbd>J</kbd><kbd>K</kbd><kbd>L</kbd> step<br><kbd>P</kbd> hop <kbd>U</kbd> tongue <kbd>O</kbd> croak",
		},
		{
			name: "Sunny",
			body: "#f0cb2a",
			dark: "#7d6300",
			belly: "#fff4b8",
			keys:
			{
				t: "up",
				f: "left",
				g: "down",
				h: "right",
				b: "hop",
				r: "tongue",
				y: "croak",
			},
			hint: "<kbd>T</kbd><kbd>F</kbd><kbd>G</kbd><kbd>H</kbd> step<br><kbd>B</kbd> hop <kbd>R</kbd> tongue <kbd>Y</kbd> croak",
		},
	];
	const START = [
			[-2, -1],
			[1, -1],
			[-2, 1],
			[1, 1],
		],
		VSTART = [
			[-3, 0],
			[3, 0],
			[0, -3],
			[0, 3],
		],
		TICK = 1100;
	const COLORS = [
		["Green", "#57c84d", "#25602a", "#c9f0a8"],
		["Orange", "#f28a36", "#8a3f12", "#ffd9a8"],
		["Purple", "#b06ad9", "#55246f", "#ecd5f8"],
		["Yellow", "#f0cb2a", "#7d6300", "#fff4b8"],
		["Red", "#e04848", "#7a1717", "#ffc9c9"],
		["Blue", "#4a8fe0", "#163f75", "#cfe3ff"],
		["Pink", "#f27cb8", "#86214f", "#ffd6ea"],
		["Teal", "#2bb5a5", "#0d5a52", "#c4f2ec"],
		["Brown", "#a8703f", "#4f2f13", "#ecd2b5"],
		["Black", "#3b3f45", "#111317", "#9aa0a8"],
		["White", "#f4f4f0", "#8a8a80", "#ffffff"],
		["Lime", "#a6e22e", "#4d6e0b", "#ecffc4"],
		["Sky", "#7fd3f5", "#1f6a8a", "#e0f6ff"],
		["Gold", "#d9a520", "#6e4f00", "#fbe7ae"],
		["Gray", "#9aa3ab", "#4a5258", "#e2e6e9"],
		["Crimson", "#b0123b", "#5a0019", "#f3b7c6"],
	];
	function ensureSlot(i)
	{
		while (SLOTS.length <= i)
		{
			const n = SLOTS.length;
			SLOTS.push(
				{
					name: "Frog " + (n + 1),
					body: COLORS[n % 16][1],
					dark: COLORS[n % 16][2],
					belly: COLORS[n % 16][3],
					keys: {},
					hint: "",
				},
			);
		}
	}
	function spawnAt(i, vs)
	{
		if (i < 4) return (vs ? VSTART : START)[i];
		const k = i - 4;
		if (vs)
		{
			const r = 6 + Math.floor(k / 8) * 3,
				a = (k * Math.PI) / 4 + (Math.floor(k / 8) * Math.PI) / 8;
			return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)];
		}
		return [(k % 6) - 3, 3 + Math.floor(k / 6)];
	}
	const SPECIES =
	{
		common:
		{
			name: "Common frog",
			cost: 0,
			p: {},
			desc: "Steps 1, hops 2, tongue reaches 5. A solid all-rounder.",
		},
		rain:
		{
			name: "Desert rain frog",
			cost: 5000,
			p:
			{
				dry: 0.3,
				tr: 4,
			},
			desc: "Tiny and round: barely dries out at all, but its tongue only reaches 4 tiles.",
		},
		leopard:
		{
			name: "Leopard frog",
			cost: 6000,
			p:
			{
				hop: 3,
			},
			desc: "Spotted sprinter: hops 3 tiles instead of 2.",
		},
		tree:
		{
			name: "Tree frog",
			cost: 8000,
			p:
			{
				rocky: true,
				climb: true,
				tr: 6,
			},
			desc: "Sticky toes: climbs trees and rocks (snakes can't reach it up a tree), and its tongue reaches 6 tiles.",
		},
		horned:
		{
			name: "Horned frog",
			cost: 9000,
			p:
			{
				gulp: 2,
			},
			desc: "Huge mouth: every fly and plant gives double food and double points.",
		},
		wood:
		{
			name: "Wood frog",
			cost: 10000,
			p:
			{
				dry: 0.5,
			},
			desc: "Tough skin: dries out half as fast. Great on dry land.",
		},
		chorus:
		{
			name: "Chorus frog",
			cost: 11000,
			p:
			{
				chorus: true,
			},
			desc: "Loud voice: croaks reach twice as far, and it can Big Croak all by itself.",
		},
		dart:
		{
			name: "Poison dart frog",
			cost: 12000,
			p:
			{
				dmg: 2,
			},
			desc: "Poison lick: double damage to predators and stuns them longer. In Versus its lick freezes a rival.",
		},
		cricket:
		{
			name: "Cricket frog",
			cost: 13000,
			p:
			{
				hop: 5,
				tr: 4,
			},
			desc: "Tiny super-jumper: hops 5 tiles, but its tongue only reaches 4.",
		},
		mantella:
		{
			name: "Golden mantella",
			cost: 13000,
			p:
			{
				dmg: 2,
				tr: 7,
			},
			desc: "Bright gold and poisonous: double damage that stuns, and its tongue reaches 7 tiles.",
		},
		glass:
		{
			name: "Glass frog",
			cost: 14000,
			p:
			{
				glass: true,
			},
			desc: "See-through: predators can't spot it unless it's right next to them, and rivals' licks slip off.",
		},
		flying:
		{
			name: "Flying frog",
			cost: 16000,
			p:
			{
				hop: 4,
				glide: true,
				climb: true,
			},
			desc: "Webbed wings: glides 4 tiles per hop, perches in trees and never slides on ice.",
		},
		tomato:
		{
			name: "Tomato frog",
			cost: 10500,
			p:
			{
				hpm: 4,
				tr: 4,
			},
			desc: "Puffs up when grabbed: 4 hearts instead of 3, but its tongue only reaches 4.",
		},
		cane:
		{
			name: "Cane toad",
			cost: 18500,
			p:
			{
				hpm: 5,
				dry: 0.7,
			},
			desc: "Big and tough: 5 hearts, and its thick skin dries out more slowly.",
		},
		rocket:
		{
			name: "Rocket frog",
			cost: 15500,
			p:
			{
				quick: true,
			},
			desc: "Super speedy: can move twice as often as other frogs.",
		},
		burrow:
		{
			name: "Burrowing frog",
			cost: 13500,
			p:
			{
				wide: true,
			},
			desc: "Digs in wherever it lands, grabbing the empty tiles right next to it too.",
		},
		paradox:
		{
			name: "Paradox frog",
			cost: 11500,
			p:
			{
				stunL: true,
			},
			desc: "Its licks leave predators dizzy, stunned for twice as long.",
		},
		mossy:
		{
			name: "Mossy frog",
			cost: 12500,
			p:
			{
				healer: true,
			},
			desc: "Licking a friend also gives them back a heart.",
		},
		pacman:
		{
			name: "Pacman frog",
			cost: 9500,
			p:
			{
				eatM: 0.5,
			},
			desc: "Eats one huge meal and is set: food drops half as fast.",
		},
		redeye:
		{
			name: "Red-eyed tree frog",
			cost: 14500,
			p:
			{
				dodge: 0.35,
				climb: true,
			},
			desc: "Flashes its red eyes to startle predators: dodges about 1 in 3 bites. Can sit in trees.",
		},
		holder:
		{
			name: "Water-holding frog",
			cost: 7000,
			p:
			{
				soak: true,
			},
			desc: "Soaks up water from marsh and reeds, which fill it up instead of drying it out.",
		},
		turtle:
		{
			name: "Turtle frog",
			cost: 8500,
			p:
			{
				safe: 5,
			},
			desc: "Pulls in like a turtle: after a bite it stays safe for 5 ticks instead of 2.",
		},
		straw:
		{
			name: "Strawberry poison frog",
			cost: 15000,
			p:
			{
				thorn: true,
			},
			desc: "Poison skin: any predator that bites it takes 1 damage back.",
		},
		fruit:
		{
			name: "Fruit-eating frog",
			cost: 9000,
			p:
			{
				herb: true,
			},
			desc: "Loves plants: berries and pond cress give it double food and water.",
		},
		night:
		{
			name: "Indian night frog",
			cost: 12000,
			p:
			{
				nightHop: true,
			},
			desc: "Wakes up at night: hops 3 tiles after dark.",
		},
		pumpkin:
		{
			name: "Pumpkin toadlet",
			cost: 13000,
			p:
			{
				magnet: true,
				tr: 4,
			},
			desc: "Tiny and glowing: flies within 2 tiles are drawn right to it, but its tongue only reaches 4.",
		},
		purple:
		{
			name: "Purple frog",
			cost: 11000,
			p:
			{
				safeHome: true,
			},
			desc: "Burrows into home ground: predators cannot bite it while it stands on your land (Co-op).",
		},
		darwin:
		{
			name: "Darwin's frog",
			cost: 12000,
			p:
			{
				medic: true,
			},
			desc: "A caring parent: any fainted frog right next to it wakes up on its own each tick.",
		},
		peeper:
		{
			name: "Spring peeper",
			cost: 10000,
			p:
			{
				peep: true,
			},
			desc: "Tiny but loud: its croak grabs empty tiles up to 3 away.",
		},
		marsupial:
		{
			name: "Marsupial frog",
			cost: 8000,
			p:
			{
				carry: true,
			},
			desc: "Carries extra: shares twice as much water and food when it licks a friend.",
		},
		hourglass:
		{
			name: "Hourglass treefrog",
			cost: 14000,
			p:
			{
				slow: true,
			},
			desc: "Time slows around it: predators within 2 tiles move only every other tick.",
		},
		golden:
		{
			name: "Panamanian golden frog",
			cost: 20000,
			p:
			{
				gold: true,
			},
			desc: "Lucky and rare: banks 25% extra points at the end of every game.",
		},
		hairy:
		{
			name: "Hairy frog",
			cost: 17000,
			p:
			{
				dmg: 3,
				claw: true,
				dry: 1.5,
			},
			desc: "Hidden claws: triple damage to predators and rivals, but its hairy skin dries out 1.5 times as fast.",
		},
		goliath:
		{
			name: "Goliath frog",
			cost: 20000,
			p:
			{
				hop: 3,
				dmg: 2,
				claw: true,
				gulp: 2,
				tr: 6,
			},
			desc: "The biggest regular frog: hops 3, double damage, double food and points from snacks, tongue reaches 6.",
		},
		god:
		{
			name: "God Frog",
			cost: 0,
			secret: true,
			hidden: true,
			p:
			{
				sz: 4,
				hop: 8,
				tr: 10,
				dmg: 3,
			},
			desc: "",
		},
		bull:
		{
			name: "Bullfrog",
			cost: 18000,
			secret: true,
			p:
			{
				sz: 2,
				hop: 4,
				tr: 7,
				dry: 2,
				eatM: 2,
			},
			desc: "Huge: takes up 2x2, steps 2 tiles (or a small 1-tile hop when 2 do not fit) or hops 4, claims up to 4 tiles at once, tongue reaches 7. Smashes trees and rocks. Needs twice the food and water.",
		},
	};
	let spc = ["common", "common", "common", "common"],
		profiles = {};
	const pkey = (n) =>
		String(n || "")
			.trim()
			.toLowerCase();
	function prof(n)
	{
		const k = pkey(n);
		if (!profiles[k])
			profiles[k] =
			{
				bank: 0,
				owned: ["common"],
			};
		const p = profiles[k];
		p.owned = ["common", ...p.owned.filter((x) => SPECIES[x] && x != "common")];
		return p;
	}
	let PWU = {};
	try
	{
		localStorage.removeItem("frogs-unlock");
	}
	catch (e)
	{
	}
	function prunePW()
	{
		const keep = new Set(names.map(pkey));
		for (const k in PWU) if (!keep.has(k)) delete PWU[k];
	}
	async function hashPw(salt, pw)
	{
		const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + "|" + pw));
		return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
	}
	const unlocked = (n) =>
	{
		const p = prof(n);
		return !!(p.pw && PWU[pkey(n)] === p.pw.h);
	};
	let pwRes = null,
		pwName = "";
	async function cloudWait()
	{
		for (let i = 0; i < 40 && DB && !cloudReady; i++) await new Promise((r) => setTimeout(r, 100));
	}
	async function askPw(n)
	{
		await cloudWait();
		return new Promise((res) =>
		{
			if (pwRes) pwRes(false);
			pwRes = res;
			pwName = n;
			const has = !!prof(n).pw;
			$("#pwt").textContent = has ? `${n}'s password` : `Make a password for ${n}`;
			$("#pwd").textContent = has
				? `Type ${n}'s password to play, shop or reset as ${n}. `
				: `${n} doesn't have a password yet. Pick one so nobody else can use ${n}'s points and frogs. You'll need it on every computer.`;
			$("#pw1").value = "";
			$("#pw2").value = "";
			$("#pw2").hidden = has;
			$("#pw1").placeholder = has ? "Password" : "New password (3 or more letters)";
			$("#pwm").textContent = "";
			$("#pwbox").hidden = false;
			setTimeout(() => $("#pw1").focus(), 0);
		});
	}
	function pwDone(ok)
	{
		$("#pwbox").hidden = true;
		const r = pwRes;
		pwRes = null;
		if (r) r(ok);
	}
	document.getElementById("pwx").onclick = () => pwDone(false);
	document.getElementById("pwf").addEventListener("submit", async (ev) =>
	{
		ev.preventDefault();
		const n = pwName,
			k = pkey(n),
			P = prof(n),
			a = $("#pw1").value;
		if (P.pw)
		{
			const h = await hashPw(P.pw.s, a);
			if (h !== P.pw.h)
			{
				$("#pwm").textContent = "Wrong password. Try again.";
				sfx("ko");
				$("#pw1").select();
				return;
			}
			PWU[k] = h;
		}
		else
		{
			if (a.length < 3)
			{
				$("#pwm").textContent = "Use at least 3 letters or numbers.";
				return;
			}
			if (a !== $("#pw2").value)
			{
				$("#pwm").textContent = "The two passwords don't match.";
				return;
			}
			const salt = [...crypto.getRandomValues(new Uint8Array(8))]
					.map((x) => x.toString(16).padStart(2, "0"))
					.join(""),
				h = await hashPw(salt, a);
			P.pw =
			{
				s: salt,
				h,
			};
			PWU[k] = h;
			saveShop();
		}
		sfx("win");
		pwDone(true);
	});
	async function needPw(list)
	{
		for (const n of [...new Set(list.map(pkey))].map((k) => list.find((m) => pkey(m) == k)))
		{
			if (unlocked(n)) continue;
			if (!(await askPw(n))) return false;
		}
		return true;
	}
	function saveShop()
	{
		cloudPush();
		try
		{
			localStorage.setItem("frogs-profiles", JSON.stringify(profiles));
			localStorage.setItem("frogs-species", JSON.stringify(spc));
		}
		catch (e)
		{
		}
	}
	let perks =
	{
		w: true,
		f: true,
		h: true,
	};
	try
	{
		const q = JSON.parse(localStorage.getItem("frogs-godperks"));
		if (q)
			perks =
			{
				w: !!q.w,
				f: !!q.f,
				h: !!q.h,
			};
	}
	catch (e)
	{
	}
	let godName = "",
		cheatOn = false;
	try
	{
		godName = localStorage.getItem("frogs-god") || "";
		cheatOn = localStorage.getItem("frogs-cheat") == "1";
	}
	catch (e)
	{
	}
	let cheats = {};
	try
	{
		cheats = JSON.parse(localStorage.getItem("frogs-cheats")) || {};
	}
	catch (e)
	{
	}
	if (godName && !Object.keys(cheats).length)
		cheats[pkey(godName)] =
		{
			n: godName.slice(0, 12),
			w: perks.w,
			f: perks.f,
			h: perks.h,
		};
	const cheatOf = (n) =>
		{
			const c = cheats[pkey(n)];
			return c
				?
					{
						w: !!c.w,
						f: !!c.f,
						h: !!c.h,
					}
				: null;
		},
		isGod = (n) => !!cheatOf(n);
	let mode = "coop",
		vsMin = 3,
		splitPref = false;
	try
	{
		splitPref = localStorage.getItem("frogs-split") == "1";
	}
	catch (e)
	{
	}
	let mode2 = 0;
	try
	{
		const v = +localStorage.getItem("frogs-vsmin");
		if ([2, 3, 5, 0].includes(v) && localStorage.getItem("frogs-vsmin") !== null) vsMin = v;
	}
	catch (e)
	{
	}
	const drought = (g) => (g && g.mode == "vs" && !isFinite(g.vsLeft) ? Math.max(0, (g.played - 180000) / 120000) : 0);
	try
	{
		if (localStorage.getItem("frogs-mode") == "vs") mode = "vs";
	}
	catch (e)
	{
	}
	let cfg = ["human", "human", "off", "off"],
		names = SLOTS.map((S) => S.name),
		cols = [0, 1, 2, 3];
	try
	{
		const c = JSON.parse(localStorage.getItem("frogs-colors"));
		if (Array.isArray(c) && c.length == 4) cols = c.map((v, i) => (v >= 0 && v < 16 ? v | 0 : i));
	}
	catch (e)
	{
	}
	try
	{
		const n = JSON.parse(localStorage.getItem("frogs-names"));
		if (Array.isArray(n) && n.length == 4) names = n.map((v, i) => String(v || "").slice(0, 12) || SLOTS[i].name);
	}
	catch (e)
	{
	}
	try
	{
		if (localStorage.getItem("frogs-epoch") !== "2")
		{
			["frogs-profiles", "frogs-best", "frogs-species", "frogs-unlock"].forEach((k) =>
				localStorage.removeItem(k),
			);
			localStorage.setItem("frogs-epoch", "2");
		}
	}
	catch (e)
	{
	}
	try
	{
		profiles = JSON.parse(localStorage.getItem("frogs-profiles")) || {};
		if (!Object.keys(profiles).length && localStorage.getItem("frogs-bank") !== null)
		{
			const o = JSON.parse(localStorage.getItem("frogs-owned") || "[]");
			profiles[pkey(names[0])] =
			{
				bank: Math.max(0, +localStorage.getItem("frogs-bank") || 0),
				owned: ["common", ...o],
			};
		}
		const p = JSON.parse(localStorage.getItem("frogs-species"));
		if (Array.isArray(p) && p.length == 4) spc = p;
	}
	catch (e)
	{
	}
	let shopper = 0,
		godSz = [4, 4, 4, 4];
	try
	{
		const g = JSON.parse(localStorage.getItem("frogs-godsize"));
		if (Array.isArray(g) && g.length == 4) godSz = g.map((v) => Math.max(4, Math.min(30, Math.round(+v) || 4)));
	}
	catch (e)
	{
	}
	const esc = (v) =>
		String(v).replace(
			/[&<>"']/g,
			(c) =>
				(
				{
					"&": "&amp;",
					"<": "&lt;",
					">": "&gt;",
					'"': "&quot;",
					"'": "&#39;",
				})[c],
		);
	try
	{
		const c = JSON.parse(localStorage.getItem("frogs-cfg"));
		if (Array.isArray(c) && c.length == 4 && c.some((v) => v != "off")) cfg = c;
	}
	catch (e)
	{
	}
	const GRASS = ["#8fcb68", "#bccd5c", "#e3a253", "#eef4f8"],
		TUFT = ["#6aa947", "#97ad44", "#c4702c", "#d2dfe7"];
	const OC =
	{
		F: "#f2bd1d",
		snake: "#8d63bd",
		pike: "#2b6f9e",
		heron: "#e2557a",
	};
	const NAME =
	{
		snake: "snake",
		pike: "pike",
		heron: "heron",
	};
	const C = document.getElementById("board"),
		X = C.getContext("2d"),
		MC = document.getElementById("mini"),
		MX = MC.getContext("2d");
	const fog = document.createElement("canvas"),
		FX = fog.getContext("2d");
	const $ = (s) => document.querySelector(s);
	let T = 44,
		dpr = 1,
		G = null,
		best = 0,
		muted = false,
		AC = null;
	try
	{
		best = +localStorage.getItem("frogs-best") || 0;
	}
	catch (e)
	{
	}

	const rnd = (n) => Math.floor(Math.random() * n);
	const pick = (a) => a[rnd(a.length)];
	const K = (x, y) => x + "," + y;
	const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
	const chebXY = (a, x, y) => Math.max(Math.abs(a.x - x), Math.abs(a.y - y));

	/* ---------- endless terrain ---------- */
	function h2(x, y, s)
	{
		let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653)) | 0;
		h = Math.imul(h ^ (h >>> 13), 1274126177);
		h ^= h >>> 16;
		return (h >>> 0) / 4294967296;
	}
	function vn(x, y, sc, s)
	{
		const fx = x / sc,
			fy = y / sc,
			ix = Math.floor(fx),
			iy = Math.floor(fy),
			tx = fx - ix,
			ty = fy - iy,
			u = tx * tx * (3 - 2 * tx),
			v = ty * ty * (3 - 2 * ty);
		const a = h2(ix, iy, s),
			b = h2(ix + 1, iy, s),
			c = h2(ix, iy + 1, s),
			d = h2(ix + 1, iy + 1, s);
		return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
	}
	function gen(x, y)
	{
		const k = K(x, y);
		let t = G.gc.get(k);
		if (t) return t;
		const s = G.seed,
			r = h2(x, y, s + 7);
		if (Math.hypot(x, y) < 2.3) t = "g";
		else if (y >= 3 && y <= 4 && x >= -1 && x <= 1) t = r < 0.3 ? "p" : "w";
		else
		{
			const n = vn(x, y, 8, s) * 0.7 + vn(x, y, 3, s + 1) * 0.3;
			const wt = G.mode == "vs" ? 0.3 : 0.41;
			if (n < wt) t = r < 0.3 ? "p" : "w";
			else if (n < wt + 0.05) t = r < 0.4 ? "r" : "g";
			else if (h2(x, y, s + 21) < (G.mode == "vs" ? 0.03 : 0.05)) t = "w";
			else if (r < 0.035) t = "k";
			else if (vn(x, y, 6, s + 41) > 0.66 && h2(x, y, s + 43) < 0.55) t = "t";
			else if (vn(x, y, 5, s + 3) > 0.7) t = "m";
			else t = r < 0.07 ? "r" : "g";
		}
		G.gc.set(k, t);
		return t;
	}
	function base(x, y)
	{
		const k = K(x, y);
		return G.ov.get(k) || G.fix.get(k) || gen(x, y);
	}
	const springFed = (x, y) => vn(x, y, 7, G.seed + 31) > 0.5;
	function tile(x, y)
	{
		const t = base(x, y);
		return G.season == 3 && (t == "w" || t == "p") && !springFed(x, y) ? "i" : t;
	}
	const swim = (x, y) => tile(x, y) == "w";
	const landy = (x, y) => "gmr".includes(tile(x, y));
	const owner = (x, y) => G.own.get(K(x, y));
	const enemyAt = (x, y) => G.enemies.find((e) => e.x == x && e.y == y);
	const flyAt = (x, y) => G.flies.find((e) => e.x == x && e.y == y);
	const RIPE = 6,
		plantAt = (x, y) => G.plants.find((p) => p.x == x && p.y == y);
	const snackAt = (x, y) => flyAt(x, y) || G.plants.find((p) => p.x == x && p.y == y && p.age >= RIPE);
	const nearSnack = (f) =>
		[...G.flies, ...G.plants.filter((p) => p.age >= RIPE)]
			.filter((p) => typeof owner(p.x, p.y) == "string")
			.reduce(
				(a, b) =>
					!a || Math.abs(b.x - f.x) + Math.abs(b.y - f.y) < Math.abs(a.x - f.x) + Math.abs(a.y - f.y) ? b : a,
				null,
			);
	const SZ = (f) => f.sz || 1;
	const covers = (f, x, y) => x >= f.x && x < f.x + SZ(f) && y >= f.y && y < f.y + SZ(f);
	const foot = (f, x, y) =>
	{
		const r = [];
		for (let j = 0; j < SZ(f); j++) for (let i = 0; i < SZ(f); i++) r.push([x + i, y + j]);
		return r;
	};
	const overlap = (f, x, y, o, ox, oy) => x < ox + SZ(o) && ox < x + SZ(f) && y < oy + SZ(o) && oy < y + SZ(f);
	const jumps = (f, far) =>
	{
		const st = [];
		for (let v = f.step || SZ(f); v >= 1; v = v > 1 ? Math.ceil(v / 2) : 0) if (!st.includes(v)) st.push(v);
		return far ? [(f.hop || 2) + (f.nightHop && G && G.turn % DAYLEN >= NIGHT ? 1 : 0), ...st] : st;
	};
	const tcell = (f, dx, dy, d) => [
		dx > 0 ? f.x + SZ(f) - 1 + d : dx < 0 ? f.x - d : f.x,
		dy > 0 ? f.y + SZ(f) - 1 + d : dy < 0 ? f.y - d : f.y,
	];
	// every cell across the frog's width at distance d, so a big frog's tongue can reach things in any of its columns or rows
	const tcells = (f, dx, dy, d) =>
	{
		const [x, y] = tcell(f, dx, dy, d),
			z = SZ(f),
			out = [];
		for (let k = 0; k < z; k++) out.push(dx ? [x, y + k] : [x + k, y]);
		return out;
	};
	const occFrog = (x, y) => G.frogs.some((f) => covers(f, x, y));
	const mid = () =>
	{
		const fr = G.frogs.length ? G.frogs : G.all;
		if (!fr.length) return G.last;
		let a = 1e9,
			b = -1e9,
			c = 1e9,
			d = -1e9;
		for (const f of fr)
		{
			const z = (f.sz || 1) - 1;
			a = Math.min(a, f.x);
			b = Math.max(b, f.x + z);
			c = Math.min(c, f.y);
			d = Math.max(d, f.y + z);
		}
		return (G.last =
		{
			x: (a + b) / 2,
			y: (c + d) / 2,
		});
	};
	function visCells(fn, pad)
	{
		const m = G.split && G.frogs.length > 1 ? pick(G.frogs) : mid(),
			r = [],
			w = Math.ceil(ZW),
			h = Math.ceil(ZH),
			x0 = Math.floor(m.x - w / 2) - (pad || 0),
			y0 = Math.floor(m.y - h / 2) - (pad || 0);
		for (let y = y0; y <= y0 + h + 2 * (pad || 0); y++)
			for (let x = x0; x <= x0 + w + 2 * (pad || 0); x++) if (fn(x, y)) r.push([x, y]);
		return r;
	}

	function genChunk(cx, cy)
	{
		G.chunks.add(K(cx, cy));
		if (G.mode == "vs") return;
		const s = G.seed;
		if (h2(cx, cy, s + 11) > 0.72) return;
		const x = cx * CH - 3 + Math.floor(h2(cx, cy, s + 12) * 7),
			y = cy * CH - 3 + Math.floor(h2(cx, cy, s + 13) * 7),
			dist = Math.hypot(x, y);
		if (dist < 7) return;
		const t = base(x, y);
		if (t == "k") return;
		const type = "wp".includes(t) ? "pike" : "snake";
		if (type == "pike") G.fix.set(K(x, y), "w");
		const lvl = 1 + Math.floor(dist / 30),
			hp =
				{
					snake: 3,
					pike: 3,
					heron: 4,
				}[type] +
				lvl -
				1;
		const e =
		{
			id: ++G.eid,
			type,
			hx: x,
			hy: y,
			x,
			y,
			rx: x,
			ry: y,
			hp,
			max: hp,
			stun: 0,
			cd: 2,
			tel: null,
			lvl,
		};
		G.enemies.push(e);
		const R = type == "heron" ? 3.6 : 3.2;
		for (let dy = -4; dy <= 4; dy++)
			for (let dx = -4; dx <= 4; dx++)
				if (dx * dx + dy * dy <= R * R)
				{
					const k = K(x + dx, y + dy);
					if (!G.own.has(k)) G.own.set(k, e.id);
				}
	}
	function ensureChunks()
	{
		for (const m of G.split && G.frogs.length > 1
			? G.frogs.map((f) => (
				{
					x: f.x,
					y: f.y,
				}))
			: [mid()])
		{
			const cx = Math.round(m.x / CH),
				cy = Math.round(m.y / CH),
				r = Math.ceil(ZW / 2 / CH) + 1;
			for (let dy = -r; dy <= r; dy++)
				for (let dx = -r; dx <= r; dx++)
				{
					const k = K(cx + dx, cy + dy);
					if (!G.chunks.has(k)) genChunk(cx + dx, cy + dy);
				}
		}
	}

	function mkFrog(slot, x, y, ai)
	{
		ensureSlot(slot);
		const S = SLOTS[slot],
			o = NET.cfg && NET.o && NET.o[slot],
			nm = o ? o.name : ai ? "CPU " + cpuNo(NET.cfg || cfg, slot) : names[slot],
			gs = o ? o.gs : godSz[slot],
			sp = o
				? o.sp
				: ai
					? CPUSP().includes(spc[slot])
						? spc[slot]
						: "common"
					: prof(names[slot]).owned.includes(spc[slot])
						? spc[slot]
						: "common",
			ch = o ? o.ch : ai ? null : cheatOf(nm);
		return {
			sp,
			god: !!ch,
			pw: !!(ch && ch.w),
			pf: !!(ch && ch.f),
			ph: !!(ch && ch.h),
			...SPECIES[sp].p,
			...(sp == "god"
				?
					{
						sz: gs,
						step: gs,
						hop: gs * 2,
						tr: Math.max(10, gs),
					}
				: {}),
			tiles: 0,
			pts: 0,
			cd: 0,
			aiT: 400,
			croakT: 0,
			name: nm,
			...((C) => (
			{
				body: C[1],
				dark: C[2],
				belly: C[3],
			}))(COLORS[o && o.col != null ? o.col : slot < 4 ? cols[slot] : slot % 16] || COLORS[0]),
			i: slot,
			ai,
			x,
			y,
			rx: x,
			ry: y,
			food: 6,
			ft: FOODT,
			wet: WMAX,
			dried: false,
			starved: false,
			starve: 0,
			dead: null,
			ko: 0,
			face: "up",
			tg: null,
			fresh: false,
			lost: false,
		};
	}

	function blankG(idle)
	{
		return {
			seed: rnd(1e9),
			gc: new Map(),
			ov: new TMap(),
			fix: new TMap(),
			own: new TMap(),
			sink: new TMap(),
			chunks: new Set(),
			enemies: [],
			eid: 0,
			frogs: [],
			all: [],
			flies: [],
			plants: [],
			bump: new Set(),
			turn: 0,
			day: 1,
			season: 0,
			score: 0,
			terr: 0,
			croakCd: 0,
			acts: {},
			tm: {},
			split: splitPref,
			mode,
			tickT: TICK,
			vsLeft: vsMin ? vsMin * 60000 : Infinity,
			played: 0,
			busy: false,
			over: false,
			idle: !!idle,
			events: [],
			stats:
			{
				flies: 0,
				kills: 0,
			},
			fx: [],
			strikes: [],
			ring: null,
			dk: 0,
			cam:
			{
				x: 0.5,
				y: 0.5,
			},
			last:
			{
				x: 0,
				y: 0,
			},
		};
	}
	function newGame(idle)
	{
		if (idle) NET.cfg = null;
		G = blankG(idle);
		(NET.cfg || cfg).forEach((c, i) =>
		{
			if (c != "off")
			{
				const f = mkFrog(i, ...spawnAt(i, mode == "vs"), c == "ai");
				G.frogs.push(f);
				G.all.push(f);
			}
		});
		if (G.frogs.some((f) => SZ(f) > 1))
		{
			const gap = mode == "vs" ? 4 : 1,
				w = G.frogs.reduce((t, f) => t + SZ(f), 0) + gap * (G.frogs.length - 1);
			let x = -Math.floor(w / 2);
			for (const f of G.frogs)
			{
				f.x = f.rx = x;
				f.y = f.ry = -Math.floor(SZ(f) / 2);
				x += SZ(f) + gap;
			}
		}
		G.chunks.add(K(0, 0));
		for (const f of G.frogs) foot(f, f.x, f.y).forEach(([x, y]) => G.fix.set(K(x, y), "g"));
		if (mode == "vs")
			for (const f of G.frogs)
			{
				for (let y = -1; y <= 1; y++)
					for (let x = -1; x <= 1; x++)
					{
						G.fix.set(K(f.x + x, f.y + y), "g");
						claimFor(f, f.x + x, f.y + y, true);
					}
				foot(f, f.x, f.y).forEach(([x, y]) =>
				{
					G.fix.set(K(x, y), "g");
					claimFor(f, x, y, true);
				});
			}
		else
		{
			for (let y = -1; y <= 1; y++)
				for (let x = -1; x <= 1; x++)
				{
					G.own.set(K(x, y), "F");
					G.terr++;
				}
			G.frogs.forEach((f) =>
				foot(f, f.x, f.y).forEach(([x, y]) =>
				{
					if (!G.own.has(K(x, y)))
					{
						G.own.set(K(x, y), "F");
						G.terr++;
					}
				}),
			);
		}
		ensureChunks();
		for (let k = 0; k < 3; k++) spawnFly(false);
		for (let k = 0; k < 4; k++) spawnPlant(RIPE);
		log(
			G.frogs.length > 1
				? `${G.frogs
						.map((f) => f.name)
						.join(", ")
						.replace(/, ([^,]*)$/, " and $1")} wake up on a tiny patch of pond. Time to grow it!`
				: `${G.frogs[0].name} wakes up alone on a tiny patch of pond. Time to grow it!`,
		);
		buildPanels();
		hud();
	}

	/* ---------- logging, effects, sound ---------- */
	function log(s)
	{
		G.events.unshift(s);
		G.events.length = Math.min(G.events.length, 6);
	}
	function batched(f, fn, near)
	{
		if (!G || !f || SZ(f) < 3) return fn();
		G.fxb = [];
		G.fxbF = near ? f : null;
		G.sfb = new Set();
		try
		{
			return fn();
		}
		finally
		{
			const b = G.fxb;
			G.fxb = null;
			G.fxbF = null;
			G.sfb = null;
			let tot = 0;
			const cnt = new Map();
			for (const t of b)
			{
				const m = String(t).match(/\+(\d+)/);
				if (m) tot += +m[1];
				const w = String(t)
					.replace(/[+\-]?\d+/g, "")
					.replace(/[!·]+/g, "")
					.trim();
				if (w) cnt.set(w, (cnt.get(w) || 0) + 1);
			}
			const parts = [...cnt]
				.sort((a, b) => b[1] - a[1])
				.slice(0, 2)
				.map(([w, n]) => (n > 1 ? `${w} ×${n}` : w));
			if (tot) parts.unshift("+" + tot);
			if (parts.length)
				G.fx.push(
					{
						x: f.x + SZ(f) / 2 - 0.5,
						y: f.y + SZ(f) * 0.55,
						text: parts.join(" · "),
						col: "#ffe066",
						t: 0,
					},
				);
		}
	}
	function fx(x, y, text, col)
	{
		const F = G.fxbF;
		if (G.fxb && (!F || (x >= F.x - 2 && x < F.x + SZ(F) + 2 && y >= F.y - 2 && y < F.y + SZ(F) + 2)))
		{
			G.fxb.push(text);
			return;
		}
		G.fx.push(
			{
				x,
				y,
				text,
				col: col || "#fff",
				t: 0,
			},
		);
	}
	function sfx(k)
	{
		if (G && G.sfb)
		{
			if (G.sfb.has(k)) return;
			G.sfb.add(k);
		}
		if (NET.role == "host" && G && G.net && NET.snd.length < 8) NET.snd.push(k);
		if (muted) return;
		try
		{
			AC = AC || new (window.AudioContext || window.webkitAudioContext)();
			if (AC.state == "suspended") AC.resume();
			const S =
			{
				lock: [520, 620, 0.06, "sine"],
				hop: [380, 720, 0.09, "sine"],
				tongue: [900, 260, 0.13, "sawtooth"],
				croak: [150, 90, 0.25, "square"],
				eat: [800, 1400, 0.1, "triangle"],
				ko: [520, 110, 0.45, "triangle"],
				day: [660, 990, 0.35, "sine"],
				big: [120, 55, 0.6, "square"],
				warn: [300, 240, 0.3, "sawtooth"],
				splash: [600, 150, 0.2, "sine"],
				hit: [240, 160, 0.12, "square"],
				win: [500, 1200, 0.5, "triangle"],
			}[k];
			const o = AC.createOscillator(),
				g = AC.createGain(),
				n = AC.currentTime;
			o.type = S[3];
			o.frequency.setValueAtTime(S[0], n);
			o.frequency.exponentialRampToValueAtTime(S[1], n + S[2]);
			g.gain.setValueAtTime(0.07, n);
			g.gain.exponentialRampToValueAtTime(0.001, n + S[2]);
			o.connect(g).connect(AC.destination);
			o.start(n);
			o.stop(n + S[2] + 0.03);
		}
		catch (e)
		{
		}
	}

	/* ---------- rules helpers ---------- */
	const out = (f) => f.ko || f.dried || f.starved;
	function shareFood(f, o)
	{
		if (f.food < 2)
		{
			fx(f.x, f.y, "Too hungry!", "#ffc27a");
			log(`${f.name} is too hungry to share food. Eat something first!`);
			return;
		}
		const give = Math.min(f.food - 1, f.carry ? 6 : 3, 10 - o.food);
		o.food += give;
		f.food -= give;
		o.ft = FOODT;
		fx(o.x, o.y, `+${give} food`, "#ffe066");
		if (o.starved)
		{
			o.starved = false;
			log(`${f.name} brings food to ${o.name}. Back on their feet!`);
			sfx("day");
		}
	}
	function tetherOK(x, y, ps)
	{
		if (G) return true;
		let a = x,
			b = x,
			c = y,
			d = y;
		for (const p of ps)
		{
			a = Math.min(a, p.x);
			b = Math.max(b, p.x);
			c = Math.min(c, p.y);
			d = Math.max(d, p.y);
		}
		return b - a <= MAXDX && d - c <= MAXDY;
	}
	const ours = (x, y) =>
	{
		const ow = owner(x, y);
		return ow == null || typeof ow == "string";
	};
	function canLand(x, y)
	{
		const t = tile(x, y);
		return t != "k" && t != "t" && !enemyAt(x, y);
	}
	const fitsT = (f, x, y) =>
		foot(f, x, y).every(([a, b]) =>
		{
			const t = tile(a, b);
			return (
				(t != "k" || f.rocky || SZ(f) > 1) &&
				(t != "t" || f.climb || SZ(f) > 1) &&
				(SZ(f) > 1 || !enemyAt(a, b))
			);
		});
	function placeRiders(fr)
	{
		for (const f of fr)
			if (f.rider)
			{
				const c = f.rider;
				if (!fr.includes(c))
				{
					f.rider = null;
					continue;
				}
				const z = SZ(c),
					h = Math.floor((z - SZ(f)) / 2),
					i = fr.filter((o) => o.rider === c).indexOf(f),
					bk = Math.round(z * 0.14),
					[fx0, fy0] = DIRS[c.face] || [0, -1],
					spread = [0, 1, -1][i % 3] * SZ(f);
				let x = c.x + h - fx0 * bk + (fx0 ? 0 : spread),
					y = c.y + h - fy0 * bk + (fy0 ? 0 : spread);
				x = Math.max(c.x, Math.min(c.x + z - SZ(f), x));
				y = Math.max(c.y, Math.min(c.y + z - SZ(f), y));
				f.x = x;
				f.y = y;
				f.wet = WMAX;
				f.food = 10;
				f.ft = FOODT;
			}
	}
	function smash(f)
	{
		if (SZ(f) < 2) return;
		let n = 0,
			r = 0;
		for (const [x, y] of foot(f, f.x, f.y))
		{
			const t = tile(x, y);
			if (t == "t")
			{
				G.ov.set(K(x, y), "g");
				n++;
				fx(x, y, "Crash!", "#ffd28a");
			}
			else if (t == "k")
			{
				G.ov.set(K(x, y), "g");
				r++;
				fx(x, y, "Crunch!", "#d6dde0");
			}
		}
		if (n || r)
		{
			sfx("hit");
			log(
				`${f.name} smashes ${[n ? (n > 1 ? n + " trees" : "a tree") : "", r ? (r > 1 ? r + " rocks" : "a rock") : ""].filter(Boolean).join(" and ")} to bits!`,
			);
		}
	}
	function hopLand(f, dx, dy, ps, far)
	{
		for (const k of jumps(f, far))
		{
			const x = f.x + dx * k,
				y = f.y + dy * k;
			if (fitsT(f, x, y) && tetherOK(x, y, ps)) return [x, y, k];
		}
		return null;
	}
	const total = (f) => f.pts + 2 * f.tiles;
	function claimFor(f, x, y, quiet, force)
	{
		const k = K(x, y),
			tag = "P" + f.i,
			prev = G.own.get(k);
		if (prev === tag || (tile(x, y) == "k" && !force) || typeof prev == "number") return;
		if (prev)
		{
			const o = G.all.find((o) => "P" + o.i === prev);
			if (o) o.tiles--;
		}
		else G.terr++;
		G.own.set(k, tag);
		f.tiles++;
		if (!quiet) fx(x, y, prev ? "Stolen!" : "+2", prev ? "#ffb3c7" : "#ffe066");
	}
	function enclose(tag, take, m)
	{
		// the connected patch of this owner's land around the frog, however big, bounds every loop it can close
		const sx0 = Math.floor(m.x),
			sy0 = Math.floor(m.y);
		let st = null;
		for (let r = 0; r <= 2 && !st; r++)
			for (let y = sy0 - r; y <= sy0 + r && !st; y++)
				for (let x = sx0 - r; x <= sx0 + r; x++)
					if (G.own.get(K(x, y)) === tag)
					{
						st = [x, y];
						break;
					}
		if (!st) return [0];
		const comp = new Set([K(st[0], st[1])]),
			cq = [st[0], st[1]];
		let a = st[0],
			b = st[0],
			c = st[1],
			d = st[1];
		for (let i = 0; i < cq.length; i += 2)
		{
			const x = cq[i],
				y = cq[i + 1];
			for (let dy = -1; dy <= 1; dy++)
				for (let dx = -1; dx <= 1; dx++)
				{
					if (!dx && !dy) continue;
					const nx = x + dx,
						ny = y + dy,
						k = K(nx, ny);
					if (comp.has(k) || G.own.get(k) !== tag) continue;
					comp.add(k);
					cq.push(nx, ny);
					if (nx < a) a = nx;
					if (nx > b) b = nx;
					if (ny < c) c = ny;
					if (ny > d) d = ny;
				}
		}
		if (comp.size < 8 || b - a < 2 || d - c < 2) return [0];
		a--;
		b++;
		c--;
		d++;
		const W = b - a + 1,
			H = d - c + 1;
		if (W * H > 8e6) return [0];
		const wall = new Uint8Array(W * H);
		G.own.forEach((v, k) =>
		{
			if (v !== tag) return;
			const i = k.indexOf(","),
				x = +k.slice(0, i),
				y = +k.slice(i + 1);
			if (x >= a && x <= b && y >= c && y <= d) wall[(y - c) * W + (x - a)] = 1;
		});
		const seen = new Uint8Array(W * H),
			q = new Int32Array(W * H);
		let qn = 0;
		const push = (i) =>
		{
			if (seen[i] || wall[i]) return;
			seen[i] = 1;
			q[qn++] = i;
		};
		for (let x = 0; x < W; x++)
		{
			push(x);
			push((H - 1) * W + x);
		}
		for (let y = 0; y < H; y++)
		{
			push(y * W);
			push(y * W + W - 1);
		}
		for (let h = 0; h < qn; h++)
		{
			const i = q[h],
				x = i % W;
			if (x > 0) push(i - 1);
			if (x < W - 1) push(i + 1);
			if (i >= W) push(i - W);
			if (i < W * (H - 1)) push(i + W);
		}
		let got = 0,
			gx = 0,
			gy = 0;
		for (let i = 0; i < W * H; i++)
		{
			if (seen[i] || wall[i]) continue;
			const x = a + (i % W),
				y = c + Math.floor(i / W);
			if (take(x, y))
			{
				got++;
				gx += x;
				gy += y;
			}
		}
		return [got, gx / got, gy / got];
	}
	function soloCroak(f)
	{
		let n = 0;
		const r = f.peep ? 3 : f.chorus ? 2 : 1,
			z = SZ(f);
		for (let y = f.y - r; y < f.y + z + r; y++)
			for (let x = f.x - r; x < f.x + z + r; x++)
			{
				const ex = Math.max(0, f.x - x, x - (f.x + z - 1)),
					ey = Math.max(0, f.y - y, y - (f.y + z - 1));
				if (ex + ey < 1 || ex + ey > r) continue;
				if (owner(x, y) == null && tile(x, y) != "k")
				{
					G.own.set(K(x, y), "F");
					G.terr++;
					G.score += 2;
					n++;
				}
			}
		fx(f.x, f.y, n ? `Ribbit! +${n}` : "Ribbit", "#ffe066");
		if (n) loopClaim(f);
	}
	function wideClaim(f)
	{
		if (!f.wide || (f.wx === f.x && f.wy === f.y)) return;
		f.wx = f.x;
		f.wy = f.y;
		for (const [dx, dy] of [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1],
		])
		{
			const x = f.x + dx,
				y = f.y + dy;
			if (owner(x, y) != null || tile(x, y) == "k") continue;
			if (G.mode == "vs") claimFor(f, x, y, true);
			else
			{
				G.own.set(K(x, y), "F");
				G.terr++;
				G.score += 2;
			}
		}
	}
	function loopClaim(f)
	{
		wideClaim(f);
		const vs = G.mode == "vs",
			tag = vs ? "P" + f.i : "F";
		const sz = G.own.ver || 0;
		if (f.lcs === sz) return;
		f.lcs = sz;
		const stolen = new Set();
		const [n, cx, cy] = enclose(
			tag,
			(x, y) =>
			{
				const k = K(x, y),
					v = G.own.get(k);
				if (typeof v == "number")
				{
					if (vs) return false;
					stolen.add(v);
				}
				if (vs)
				{
					claimFor(f, x, y, true, true);
					return G.own.get(k) === tag;
				}
				G.own.set(k, "F");
				G.terr++;
				G.score += 2;
				return true;
			},
			{
				x: f.x + SZ(f) / 2,
				y: f.y + SZ(f) / 2,
			},
		);
		stolen.forEach(stealFrom);
		if (n)
		{
			fx(cx, cy, `Loop! +${n}`, "#ffe066");
			log(
				vs
					? `${f.name} closes a loop and grabs ${n} tiles!`
					: `The frogs close a loop and claim ${n} tiles inside!`,
			);
			sfx("win");
		}
	}
	function landLeft(id)
	{
		for (const v of G.own.values()) if (v === id) return true;
		return false;
	}
	function stealFrom(id)
	{
		const e = G.enemies.find((e) => e.id === id);
		if (!e || e.angry || landLeft(id)) return;
		e.angry = true;
		e.stun = 0;
		e.hp += 1;
		e.max += 1;
		log(`The ${NAME[e.type]} has lost all its land and is FURIOUS! It's coming for you!`);
		G.banner =
		{
			text: `Angry ${NAME[e.type]}!`,
			sub: "It lost all its land and is hunting the frogs",
			t: 0,
		};
		sfx("warn");
	}
	function claimAt(x, y, quiet)
	{
		const k = K(x, y),
			v = G.own.get(k);
		if (v === "F" || tile(x, y) == "k") return 0;
		G.own.set(k, "F");
		G.terr++;
		G.score += 2;
		if (!quiet) fx(x, y, "+2", "#ffe066");
		if (typeof v == "number") stealFrom(v);
		return 1;
	}
	function slide(x, y, dx, dy, ps, f)
	{
		let n = 0;
		const tr = [];
		while (
			!(f && f.glide) &&
			tile(x, y) == "i" &&
			(f ? fitsT(f, x + dx, y + dy) : canLand(x + dx, y + dy)) &&
			tetherOK(x + dx, y + dy, ps) &&
			n < 3
		)
		{
			tr.push([x, y]);
			x += dx;
			y += dy;
			n++;
		}
		const r = [x, y];
		r.trail = tr;
		return r;
	}
	function claim(f)
	{
		if (f.ko) return;
		const q = SZ(f) > 2,
			t0 = G.mode == "vs" ? f.tiles : G.terr;
		foot(f, f.x, f.y).forEach(([x, y]) =>
		{
			if (G.mode == "vs") claimFor(f, x, y, q);
			else claimAt(x, y, q);
		});
		const n = (G.mode == "vs" ? f.tiles : G.terr) - t0;
		if (q && n > 0) fx(f.x + SZ(f) / 2 - 0.5, f.y + SZ(f) / 2 - 0.5, `+${n * 2}`, "#ffe066");
	}
	function eatPlant(f, p)
	{
		G.plants = G.plants.filter((e) => e !== p);
		const berry = p.kind == "berry",
			pts = (berry ? 15 : 8) * (f.gulp || 1);
		const hm = f.herb ? 2 : 1;
		f.food = Math.min(10, f.food + (berry ? 2 : 1) * (f.gulp || 1) * hm);
		f.ft = FOODT;
		f.wet = Math.min(WMAX, f.wet + (berry ? 2 : 3) * hm);
		if (f.wet > 0) f.dried = false;
		if (f.starve || f.starved)
		{
			f.starve = 0;
			f.starved = false;
			log(`${f.name} munches a plant just in time!`);
		}
		if (G.mode == "vs") f.pts += pts;
		else G.score += pts;
		G.stats.flies++;
		fx(p.x, p.y, berry ? `+${pts} berries` : `+${pts} cress`, berry ? "#ff9db0" : "#b6ffa8");
		sfx("eat");
	}
	function spawnPlant(age)
	{
		const c = visCells((x, y) =>
		{
			const t = tile(x, y);
			return (
				(t == "g" || t == "m" || t == "w") &&
				ours(x, y) &&
				!plantAt(x, y) &&
				!flyAt(x, y) &&
				!occFrog(x, y) &&
				!enemyAt(x, y)
			);
		});
		if (!c.length) return;
		const mine = c.filter(([x, y]) => typeof owner(x, y) == "string");
		const [x, y] = pick(mine.length && Math.random() < 0.6 ? mine : c);
		G.plants.push(
			{
				x,
				y,
				rx: x,
				ry: y,
				kind: tile(x, y) == "w" ? "cress" : "berry",
				age: age || 0,
			},
		);
	}
	function eat(f, fl)
	{
		if (fl.kind) return eatPlant(f, fl);
		G.flies = G.flies.filter((e) => e !== fl);
		f.food = Math.min(10, f.food + (f.gulp || 1));
		f.ft = FOODT;
		if (f.starve || f.starved)
		{
			f.starve = 0;
			f.starved = false;
			log(`${f.name} gulps a fly just in time!`);
		}
		{
			const v = (fl.ff ? 25 : 10) * (f.gulp || 1);
			if (G.mode == "vs") f.pts += v;
			else G.score += v;
		}
		G.stats.flies++;
		fx(fl.x, fl.y, fl.ff ? "+25" : "+10", "#ffe066");
		sfx("eat");
	}
	function eatAt(f)
	{
		if (f.ko) return;
		for (const [x, y] of foot(f, f.x, f.y))
		{
			const fl = snackAt(x, y);
			if (fl) eat(f, fl);
		}
	}
	const HPMAX = 3,
		HPM = (f) => f.hpm || HPMAX;
	function knock(f, why)
	{
		if (f.ko) return;
		if (f.god && f.ph)
		{
			fx(f.x, f.y, "Phew!", "#fff");
			return;
		}
		if (f.hp === undefined) f.hp = HPM(f);
		if (f.inv > 0)
		{
			fx(f.x, f.y, "Dodged!", "#fff");
			return;
		}
		if (f.safeHome && owner(f.x, f.y) === "F")
		{
			fx(f.x, f.y, "Safe at home!", "#fff");
			return;
		}
		if (f.dodge && Math.random() < f.dodge)
		{
			fx(f.x, f.y, "Dodged!", "#fff");
			f.inv = 1;
			return;
		}
		f.hp--;
		f.inv = f.safe || 2;
		f.hpT = 0;
		if (f.hp > 0)
		{
			fx(f.x, f.y, `Ouch! ${"♥".repeat(f.hp)}`, "#ff8fa8");
			sfx("hit");
			return;
		}
		f.hp = HPM(f);
		f.ko = 6;
		f.fresh = true;
		f.tg = null;
		log(`${f.name} ${why}!`);
		G.banner =
		{
			text: `${f.name} ${why}!`,
			sub: "Another frog can croak next to them or lick them within 6 turns",
			t: 0,
		};
		fx(f.x, f.y, "Oof!", "#fff");
		sfx("ko");
	}
	function share(f, o, quiet)
	{
		if (o.wet >= WMAX) return;
		if (f.wet < 2)
		{
			fx(f.x, f.y, "Too dry!", "#9fd4ff");
			log(`${f.name} is too dry to share water. Fill up in a pond first!`);
			return;
		}
		const give = Math.min(f.wet - 1, (o.dried ? 6 : 3) * (f.carry ? 2 : 1), WMAX - o.wet);
		o.wet += give;
		f.wet -= give;
		fx(o.x, o.y, `+${give} water`, "#9fd4ff");
		if (o.dried)
		{
			o.dried = false;
			log(`${f.name} brings water to ${o.name}. Back on their feet!`);
			sfx("day");
		}
		else if (!quiet) log(`${f.name} shares some water with ${o.name}.`);
	}
	function revive(o, by)
	{
		o.ko = 0;
		o.hp = HPM(o);
		o.inv = 2;
		log(`${by.name} revives ${o.name}!`);
		fx(o.x, o.y, "Revived!", "#b6ffa8");
		sfx("day");
	}
	function spawnFly(ff, mosq)
	{
		const m = G.split && G.frogs.length > 1 ? pick(G.frogs) : mid();
		let c = [];
		G.own.forEach((v, k) =>
		{
			if (typeof v != "string") return;
			const [x, y] = k.split(",").map(Number);
			if (
				Math.abs(x - m.x) <= ZW / 2 &&
				Math.abs(y - m.y) <= ZH / 2 &&
				tile(x, y) != "k" &&
				!flyAt(x, y) &&
				!occFrog(x, y)
			)
				c.push([x, y]);
		});
		if (c.length)
		{
			const [x, y] = pick(c);
			G.flies.push(
				{
					x,
					y,
					rx: x,
					ry: y,
					ff,
					mosq: !!mosq && !ff,
				},
			);
		}
	}
	function hurt(e, dmg)
	{
		e.hp -= dmg;
		e.stun = Math.max(e.stun, 2);
		e.tel = null;
		fx(e.x, e.y, `-${dmg}`, "#ff8fa8");
		sfx("hit");
		if (e.hp <= 0) kill(e);
	}
	function kill(e)
	{
		G.enemies = G.enemies.filter((z) => z !== e);
		let n = 0;
		G.own.forEach((v, k) =>
		{
			if (v === e.id)
			{
				G.own.set(k, "F");
				n++;
			}
		});
		G.terr += n;
		G.score += 2 * n + 30 * e.max;
		G.stats.kills++;
		log(`The ${NAME[e.type]} is beaten! Its ${n} tiles join your territory.`);
		if (n) fx(e.x, e.y, `+${n} tiles`, "#ffe066");
		G.ring =
		{
			x: e.x,
			y: e.y,
			t: 0,
			col: "255,215,80",
		};
		sfx("win");
	}
	function stepToward(e, ok, targets, cap)
	{
		if (!targets.length) return null;
		const sk = K(e.x, e.y),
			prev = new Map([[sk, null]]),
			q = [[e.x, e.y]],
			ts = new Set(targets.map((f) => K(f.x, f.y)));
		let qi = 0;
		while (qi < q.length && qi < (cap || 600))
		{
			const [x, y] = q[qi++],
				k0 = K(x, y);
			if (ts.has(k0) && k0 !== sk)
			{
				let cur = k0,
					p = prev.get(cur);
				while (p != null && p !== sk)
				{
					cur = p;
					p = prev.get(cur);
				}
				return cur.split(",").map(Number);
			}
			for (const [dx, dy] of Object.values(DIRS))
			{
				const nx = x + dx,
					ny = y + dy,
					k = K(nx, ny);
				if (prev.has(k) || !ok(nx, ny)) continue;
				prev.set(k, k0);
				q.push([nx, ny]);
			}
		}
		return null;
	}
	function wander(e, ok)
	{
		const o = Object.values(DIRS)
			.map(([dx, dy]) => [e.x + dx, e.y + dy])
			.filter(([x, y]) => ok(x, y));
		return o.length ? pick(o) : null;
	}

	/* ---------- AI frogs ---------- */
	function nearestTile(f, pred, r)
	{
		for (let d = 1; d <= r; d++)
		{
			const c = [];
			for (let y = f.y - d; y <= f.y + d; y++)
				for (let x = f.x - d; x <= f.x + d; x++)
					if (Math.max(Math.abs(x - f.x), Math.abs(y - f.y)) == d && pred(x, y))
						c.push(
							{
								x,
								y,
							},
						);
			if (c.length)
				return c.sort(
					(a, b) => Math.abs(a.x - f.x) + Math.abs(a.y - f.y) - (Math.abs(b.x - f.x) + Math.abs(b.y - f.y)),
				)[0];
		}
		return null;
	}
	const seenT = (x, y) => typeof owner(x, y) == "string" || occFrog(x, y);
	// CPU frogs only use what players can see: their own land and the frogs. Anything in the mist is unknown.
	function blindLand(f, dx, dy, ps, far)
	{
		for (const k of jumps(f, far))
		{
			const x = f.x + dx * k,
				y = f.y + dy * k;
			if (!tetherOK(x, y, ps)) continue;
			const ft = foot(f, x, y);
			if (
				ft.some(
					([a, b]) =>
						(occFrog(a, b) && !covers(f, a, b)) ||
						G.bump.has(K(a, b)) ||
						(tile(a, b) == "k" && !f.rocky && SZ(f) < 2) ||
						(tile(a, b) == "t" && !f.climb && SZ(f) < 2),
				)
			)
				continue;
			if (ft.some(([a, b]) => !seenT(a, b))) return [x, y, k, true];
			if (fitsT(f, x, y)) return [x, y, k, false];
		}
		return null;
	}
	function findWater(f)
	{
		const w = nearestTile(
			f,
			(x, y) => seenT(x, y) && "wi".includes(tile(x, y)) && canLand(x, y) && !occFrog(x, y),
			20,
		);
		if (w)
		{
			f.wm =
			{
				x: w.x,
				y: w.y,
			};
			return w;
		}
		if (f.wm && "wi".includes(tile(f.wm.x, f.wm.y))) return f.wm;
		f.wm = null;
		return null;
	}
	function pathDir(f, g, R = 24)
	{
		if (!g || SZ(f) > 1) return null;
		const sx = f.x,
			sy = f.y,
			W = 2 * R + 1,
			key = (x, y) => (x - sx + R) * W + (y - sy + R),
			prev = new Int8Array(W * W).fill(-1),
			ds = Object.keys(DIRS),
			q = [sx, sy],
			stop = g.food !== undefined ? 1 : 0;
		prev[key(sx, sy)] = 4;
		for (let i = 0; i < q.length; i += 2)
		{
			const x = q[i],
				y = q[i + 1];
			if (Math.abs(x - g.x) + Math.abs(y - g.y) <= stop)
			{
				let cx = x,
					cy = y,
					d = -1;
				while (cx != sx || cy != sy)
				{
					d = prev[key(cx, cy)];
					const [dx, dy] = DIRS[ds[d]];
					cx -= dx;
					cy -= dy;
				}
				return d < 0 ? null : ds[d];
			}
			for (let k = 0; k < 4; k++)
			{
				const [dx, dy] = DIRS[ds[k]],
					nx = x + dx,
					ny = y + dy;
				if (Math.abs(nx - sx) > R || Math.abs(ny - sy) > R) continue;
				const kk = key(nx, ny);
				if (prev[kk] !== -1) continue;
				if (seenT(nx, ny) && !canLand(nx, ny)) continue;
				prev[kk] = k;
				q.push(nx, ny);
			}
		}
		return null;
	}
	function aiAct(f)
	{
		if (f.rider)
			return Math.random() < 0.2
				?
					{
						type: "croak",
					}
				:
					{
						type: "ride",
					};
		const others = G.frogs.filter((o) => o !== f),
			dirs = Object.keys(DIRS);
		const line = (dir) =>
		{
			const [dx, dy] = DIRS[dir];
			for (let d = 1; d <= (f.tr || 5); d++)
			{
				const [x, y] = tcell(f, dx, dy, d);
				const o = others.find((o) => covers(o, x, y));
				if (o)
					return {
						k: "frog",
						o,
					};
				if (!seenT(x, y)) continue;
				if (tile(x, y) == "k") return null;
				const e = enemyAt(x, y);
				if (e)
					return {
						k: "enemy",
						e,
					};
				const fl = snackAt(x, y);
				if (fl)
					return {
						k: "fly",
						fl,
					};
			}
			return null;
		};
		const L = Object.fromEntries(dirs.map((d) => [d, line(d)]));
		for (const d of dirs)
		{
			const h = L[d];
			if (
				h &&
				h.k == "frog" &&
				(h.o.ko || (h.o.starved && f.food >= 2) || (h.o.dried && f.wet >= 3) || (h.o.wet <= 3 && f.wet >= 9))
			)
				return {
					type: "tongue",
					dir: d,
				};
		}
		if (others.some((o) => o.ko && cheb(o, f) <= 1))
			return {
				type: "croak",
			};
		const needy = others.find((o) => o.dried || o.ko || o.starved);
		const vis = G.enemies.filter((e) => seenT(e.x, e.y));
		let goal = null;
		const water = f.wet < WMAX ? findWater(f) : null,
			wd = water ? Math.abs(water.x - f.x) + Math.abs(water.y - f.y) : 99;
		const thirsty =
				water &&
				(f.wet <= Math.ceil(wd / 2) + 4 ||
					(wd <= 3 && f.wet <= WMAX - 4) ||
					(needy && needy.dried && f.wet < 5)),
			lost = !water && f.wet <= 7;
		if (thirsty) goal = water;
		if (
			"wi".includes(tile(f.x, f.y)) &&
			f.wet < WMAX - 1 &&
			!needy &&
			f.food > 3 &&
			!vis.some((e) => cheb(e, f) <= 2)
		)
		{
			for (const d of dirs)
			{
				const h = L[d];
				if (h && h.k == "fly")
					return {
						type: "tongue",
						dir: d,
					};
			}
			return null;
		}
		if (!thirsty)
		{
			const near = vis.filter((e) => cheb(e, f) <= 3);
			if (near.length && !G.croakCd)
			{
				const buddy = others.find(
					(o) => !out(o) && cheb(o, f) <= 2 && G.acts[o.i] && G.acts[o.i].type == "croak",
				);
				if (buddy || G.frogs.length == 1)
					return {
						type: "croak",
					};
			}
			for (const d of dirs)
			{
				const h = L[d];
				if (h && h.k == "enemy" && !h.e.tel)
					return {
						type: "tongue",
						dir: d,
					};
			}
			for (const d of dirs)
			{
				const h = L[d];
				if (h && h.k == "fly")
					return {
						type: "tongue",
						dir: d,
					};
			}
		}
		if (!goal && needy) goal = needy;
		else if (!goal && f.food <= 4) goal = nearSnack(f);
		const ps = others.map((o) => (
			{
				x: o.x,
				y: o.y,
			})),
			c = mid(),
			gd = (x, y) => (goal ? Math.abs(x - goal.x) + Math.abs(y - goal.y) : 0),
			pd = pathDir(f, goal);
		const danger = (x, y) =>
			vis.some(
				(e) =>
					(e.tel && e.tel.some(([a, b]) => a == x && b == y)) ||
					(e.type != "heron" && !e.stun && Math.abs(e.x - x) + Math.abs(e.y - y) <= 1),
			);
		let best = null,
			bs = danger(f.x, f.y) ? -40 : -3 + Math.random(),
			bestFar = true;
		for (const d of dirs)
			for (const far of [true, false])
			{
				const [dx, dy] = DIRS[d],
					h = blindLand(f, dx, dy, ps, far);
				if (!h || (far && h[2] < (f.hop || 2))) continue;
				const [x, y] = h;
				let s = Math.random() * 2;
				if (h[2] == 2 && !seenT(f.x + dx, f.y + dy)) s += 4;
				if (danger(x, y)) s -= 50;
				if (!seenT(x, y)) s += lost ? 18 : 6;
				if (goal) s += (gd(f.x, f.y) - gd(x, y)) * 12;
				if (pd === d) s += far ? 14 : 30;
				if (!goal && !lost)
					s -= Math.max(0, Math.abs(x - c.x) - 4) * 2 + Math.max(0, Math.abs(y - c.y) - 3) * 2;
				if (s > bs)
				{
					bs = s;
					best = d;
					bestFar = far;
				}
			}
		return best
			?
				{
					type: "hop",
					dir: best,
					far: bestFar,
				}
			:
				{
					type: "croak",
				};
	}

	/* ---------- turn resolution ---------- */
	function resolve(q)
	{
		const g = G,
			fr = g.frogs.slice(),
			A = (f) => g.acts[f.i],
			night = g.turn % DAYLEN >= NIGHT,
			winter = g.season == 3;
		const others = (f) => fr.filter((o) => o !== f),
			start = new Map(
				fr.map((f) => [
					f,
					{
						x: f.x,
						y: f.y,
					},
				]),
			);
		const moving = (f) => !out(f) && A(f) && A(f).type == "hop",
			startsOf = (f) => others(f).map((o) => start.get(o));
		for (const f of fr)
		{
			const a = A(f);
			if (!f.rider || !a || a.type != "croak") continue;
			const c = f.rider,
				z = SZ(c),
				spots = [];
			for (let y = c.y - 1; y <= c.y + z; y++)
				for (let x = c.x - 1; x <= c.x + z; x++)
					if (
						(x < c.x || x >= c.x + z || y < c.y || y >= c.y + z) &&
						fitsT(f, x, y) &&
						!fr.some((q) => q !== f && covers(q, x, y))
					)
						spots.push([x, y]);
			if (spots.length)
			{
				const [x, y] = spots.sort((p, q) => Math.abs(p[1] - c.y - z) - Math.abs(q[1] - c.y - z))[0];
				f.rider = null;
				f.x = x;
				f.y = y;
				log(`${f.name} climbs down from ${c.name}'s back.`);
				fx(x, y, "Hop down!", "#ffe066");
			}
			else fx(f.x, f.y, "No room!");
			g.acts[f.i] =
			{
				type: "none",
			};
		}
		// 1. hops (simultaneous)
		const dest = new Map();
		for (const f of fr)
		{
			const a = A(f);
			if (out(f) || !a || a.type != "hop")
			{
				dest.set(f, [f.x, f.y]);
				continue;
			}
			if (f.rider)
			{
				const c = f.rider,
					[ddx, ddy] = DIRS[a.dir];
				f.offOf = c;
				f.rider = null;
				f.x = ddx > 0 ? c.x + SZ(c) - 1 : ddx < 0 ? c.x : f.x;
				f.y = ddy > 0 ? c.y + SZ(c) - 1 : ddy < 0 ? c.y : f.y;
				start.set(
					f,
					{
						x: f.x,
						y: f.y,
					},
				);
			}
			f.face = a.dir;
			const [dx, dy] = DIRS[a.dir],
				ps = startsOf(f);
			const o =
				SZ(f) == 1 &&
				others(f).find(
					(o) =>
						SZ(o) == 1 &&
						!moving(o) &&
						((o.x == f.x + dx && o.y == f.y + dy) || (a.far && o.x == f.x + 2 * dx && o.y == f.y + 2 * dy)),
				);
			if (o)
			{
				let done = false;
				for (const k of [2, 1])
				{
					const lx = o.x + dx * k,
						ly = o.y + dy * k;
					if (
						fitsT(f, lx, ly) &&
						!others(f).some((q) => covers(q, lx, ly) && !moving(q)) &&
						tetherOK(lx, ly, ps)
					)
					{
						log(`${f.name} leapfrogs over ${o.name}!`);
						fx(o.x, o.y, "Leapfrog!", "#ffe066");
						dest.set(f, slide(lx, ly, dx, dy, ps, f));
						done = true;
						break;
					}
				}
				if (!done) dest.set(f, [f.x, f.y]);
				continue;
			}
			if (SZ(f) == 1)
			{
				let st = null;
				for (const k of jumps(f, a.far))
				{
					const ft = foot(f, f.x + dx * k, f.y + dy * k),
						e = g.enemies.find((e) => ft.some(([p, q]) => p == e.x && q == e.y));
					if (e)
					{
						st = [e, k];
						break;
					}
					if (fitsT(f, f.x + dx * k, f.y + dy * k) && tetherOK(f.x + dx * k, f.y + dy * k, ps)) break;
				}
				if (st)
				{
					const [e, k] = st,
						dmg = (SZ(f) > 3 ? 6 : SZ(f) > 1 ? 3 : 1) + (k > SZ(f) ? 1 : 0) + ((f.dmg || 1) - 1);
					fx(e.x, e.y, "Stomp!", "#ffd28a");
					log(`${f.name} ${k > SZ(f) ? "hops" : "jumps"} on the ${NAME[e.type]}! Stomp!`);
					hurt(e, dmg);
					dest.set(f, [f.x, f.y]);
					continue;
				}
			}
			const h = hopLand(f, dx, dy, ps, a.far);
			if (!h)
			{
				g.bump.add(K(f.x + dx, f.y + dy));
				if (a.far) g.bump.add(K(f.x + 2 * dx, f.y + 2 * dy));
				const x2 = f.x + dx,
					y2 = f.y + dy;
				fx(f.x, f.y, !tetherOK(x2, y2, ps) ? "Too far!" : "Blocked!");
				dest.set(f, [f.x, f.y]);
				continue;
			}
			f.path = [];
			for (let j = 1; j < h[2]; j++) f.path.push(...foot(f, f.x + dx * j, f.y + dy * j));
			dest.set(f, slide(h[0], h[1], dx, dy, ps, f));
		}
		for (let it = 0; it < 6; it++)
		{
			let ch = false;
			for (let i = 0; i < fr.length; i++)
				for (let j = i + 1; j < fr.length; j++)
				{
					const p = fr[i],
						q = fr[j],
						dp = dest.get(p),
						dq = dest.get(q);
					if (
						!(SZ(p) > 3 || SZ(q) > 3 || p.rider === q || q.rider === p || p.offOf === q || q.offOf === p) &&
						overlap(p, dp[0], dp[1], q, dq[0], dq[1])
					)
					{
						for (const z of [p, q])
						{
							const s0 = start.get(z),
								d0 = dest.get(z);
							if (d0[0] != s0.x || d0[1] != s0.y)
							{
								dest.set(z, [s0.x, s0.y]);
								ch = true;
							}
						}
						fx(p.x, p.y, "Bonk!");
					}
				}
			if (!ch) break;
		}
		if (
			!tetherOK(
				dest.get(fr[0])[0],
				dest.get(fr[0])[1],
				fr.map((f) => (
				{
					x: dest.get(f)[0],
					y: dest.get(f)[1],
				})),
			)
		)
		{
			fr.forEach((f) =>
			{
				const s0 = start.get(f);
				dest.set(f, [s0.x, s0.y]);
			});
			fx(fr[0].x, fr[0].y, "Stay together!");
		}
		fr.forEach((f) =>
		{
			const d = dest.get(f),
				s0 = start.get(f);
			if (f.x != d[0] || f.y != d[1]) sfx("hop");
			f.x = d[0];
			f.y = d[1];
			f.swept = null;
			if (f.x != s0.x || f.y != s0.y)
			{
				f.swept = [
					...(f.path || []),
					...(d.trail || []).flatMap(([x, y]) => foot(f, x, y)),
					...foot(f, f.x, f.y),
				];
				if (f.path) f.path.forEach(([x, y]) => claimAt(x, y));
				if (d.trail) d.trail.forEach(([x, y]) => foot(f, x, y).forEach((c) => claimAt(...c)));
			}
			f.path = null;
		});
		for (const f of fr)
		{
			if (SZ(f) < 2 || !f.swept) continue;
			const set = new Set(f.swept.map(([x, y]) => K(x, y)));
			for (const e of [...g.enemies])
				if (set.has(K(e.x, e.y)))
				{
					fx(e.x, e.y, "Squashed!", "#ffd28a");
					log(`${f.name} squashes the ${NAME[e.type]}!`);
					kill(e);
				}
		}
		for (const o of fr)
		{
			if (o.rider) continue;
			if (o.offOf)
			{
				if (fr.includes(o.offOf) && foot(o, o.x, o.y).some(([x, y]) => covers(o.offOf, x, y)))
					o.rider = o.offOf;
				else log(`${o.name} hops off ${o.offOf.name}'s back.`);
				continue;
			}
			const c = fr.find((f) => f !== o && SZ(f) > 3 && foot(o, o.x, o.y).some(([x, y]) => covers(f, x, y)));
			if (c)
			{
				o.rider = c;
				o.ko = 0;
				o.dried = false;
				o.starved = false;
				o.starve = 0;
				log(`${c.name} scoops ${o.name} up onto its back!`);
				fx(o.x, o.y, "All aboard!", "#ffe066");
			}
		}
		fr.forEach((f) =>
		{
			f.offOf = null;
		});
		placeRiders(fr);
		fr.forEach((f) =>
		{
			if (!f.rider)
			{
				smash(f);
				eatAt(f);
				claim(f);
			}
		});
		fr.forEach((f) =>
		{
			if (!f.rider) loopClaim(f);
		});

		// 2. tongues
		const th = [];
		for (const f of fr)
		{
			const a = A(f);
			if (out(f) || !a || a.type != "tongue") continue;
			f.face = a.dir;
			const [dx, dy] = DIRS[a.dir],
				R = f.tr || 5;
			let len = R + 0.2,
				hit = null;
			for (let d = 1; d <= R; d++)
			{
				const cs = tcells(f, dx, dy, d).filter(([x, y]) => tile(x, y) != "k");
				if (!cs.length)
				{
					len = d - 0.55;
					break;
				}
				let o = null,
					e = null,
					fl = null;
				for (const [x, y] of cs)
				{
					o = o || others(f).find((q) => covers(q, x, y));
					e = e || enemyAt(x, y);
					fl = fl || snackAt(x, y);
				}
				if (o)
				{
					hit =
					{
						k: "frog",
						o,
						d,
					};
					len = d;
					break;
				}
				if (e)
				{
					hit =
					{
						k: "enemy",
						e,
					};
					len = d;
					break;
				}
				if (fl)
				{
					hit =
					{
						k: "fly",
						fl,
					};
					len = d;
					break;
				}
			}
			f.tg =
			{
				dx,
				dy,
				len: len + (SZ(f) - 1) / 2,
				t: 0,
			};
			th.push(
				{
					f,
					hit,
					dx,
					dy,
				},
			);
		}
		if (th.length) sfx("tongue");
		const isMutual = (h) =>
			h.hit &&
			h.hit.k == "frog" &&
			th.some((q) => q.f === h.hit.o && q.hit && q.hit.k == "frog" && q.hit.o === h.f);
		if (th.some(isMutual))
		{
			const h = th.find(isMutual);
			log(`${h.f.name} and ${h.hit.o.name} share a sticky smooch. Mwah!`);
			fx(h.f.x, h.f.y, "Mwah!", "#ffb3c7");
		}
		const eh = new Map();
		for (const h of th)
		{
			const {f, hit, dx, dy} = h;
			if (!hit) continue;
			if (hit.k == "frog")
			{
				const o = hit.o,
					mu = isMutual(h),
					[nx, ny] = tcell(f, dx, dy, 1);
				if (!mu && hit.d > 1 && SZ(o) == 1 && fitsT(o, nx, ny) && !fr.some((q) => covers(q, nx, ny)))
				{
					o.x = nx;
					o.y = ny;
				}
				if (o.ko) revive(o, f);
				else if (!mu && !o.dried && !o.starved && o.wet >= WMAX)
					log(`${f.name} yanks ${o.name} over with a sticky tongue!`);
				share(f, o, mu);
				if (f.healer && (o.hp ?? HPM(o)) < HPM(o))
				{
					o.hp = (o.hp ?? HPM(o)) + 1;
					fx(o.x, o.y, "+♥", "#ff8fa8");
				}
				if (o.starved || o.food <= 2) shareFood(f, o);
				eatAt(o);
				claim(o);
			}
			else if (hit.k == "fly")
			{
				if (g.flies.includes(hit.fl) || g.plants.includes(hit.fl)) eat(f, hit.fl);
			}
			else
			{
				const l = eh.get(hit.e) || [];
				l.push(f);
				eh.set(hit.e, l);
			}
		}
		eh.forEach((by, e) =>
		{
			let dmg = by.reduce((t, q) => t + (q.dmg || 1), 0) * (owner(e.x, e.y) == "F" ? 2 : 1);
			let team = by.length > 1;
			if (q)
			{
				const now = performance.now(),
					L = e.lk;
				if (L && L.t > now - 1200 && !by.includes(L.f) && fr.includes(L.f)) team = true;
				e.lk =
				{
					f: by[0],
					t: now,
				};
			}
			if (team)
			{
				dmg++;
				log(`Team tongue! ${by.length} frogs lick the ${NAME[e.type]} at once.`);
				fx(e.x, e.y, "Team tongue!", "#ffe066");
			}
			hurt(e, dmg);
			if (by.some((q) => q.stunL)) e.stun = Math.max(e.stun || 0, 4);
			if (by.some((q) => q.dmg > 1 && !q.claw))
			{
				e.stun = Math.max(e.stun, 4);
				fx(e.x, e.y, "Poisoned!", "#c7ff6b");
			}
		});

		// 3. croaks
		const active = fr.filter((f) => !out(f)),
			cr = active.filter((f) => A(f) && A(f).type == "croak"),
			cr0 = cr.slice();
		if (q && cr.length)
		{
			const now = performance.now();
			cr.forEach((f) => (f.crT = now));
			for (const f of active)
				if (!cr.includes(f) && f.crT > now - 1600 && cr.every((a) => cheb(a, f) <= 2)) cr.push(f);
		}
		if (cr.length) sfx("croak");
		const close = cr.every((a) => cr.every((b) => cheb(a, b) <= 2));
		const voices = cr.length + cr.filter((f) => f.chorus).length;
		if (cr.length && voices >= Math.min(2, active.length) && close)
		{
			if (g.croakCd > 0)
			{
				log(`The Big Croak is still recharging (${g.croakCd} turns).`);
				fx(cr[0].x, cr[0].y, "Croak?");
			}
			else
			{
				g.croakCd = 8;
				cr.forEach((f) => (f.crT = 0));
				g.ring =
				{
					x: cr.reduce((s, f) => s + f.x, 0) / cr.length,
					y: cr.reduce((s, f) => s + f.y, 0) / cr.length,
					t: 0,
					col: "255,255,255",
				};
				sfx("big");
				let n = 0;
				for (const e of [...g.enemies])
				{
					if (e.tel && cr.some((f) => cheb(f, e) <= 6))
					{
						e.tel = null;
						n++;
					}
					if (cr.some((f) => cheb(f, e) <= (f.chorus ? 5 : 3)))
					{
						n++;
						hurt(e, 2);
						e.stun = 3;
					}
				}
				log(n ? "BIG CROAK! The predators reel back in fright." : "BIG CROAK! The whole pond trembles.");
			}
		}
		for (const f of cr0)
		{
			const ko = others(f).filter((o) => o.ko && cheb(f, o) <= 1);
			if (ko.length) ko.forEach((o) => revive(o, f));
			else if (!(voices >= Math.min(2, active.length) && close)) soloCroak(f);
		}

		if (q == "act")
		{
			g.acts = {};
			hud();
			return;
		}
		// 4. moisture and food
		g.turn++;
		for (const f of fr)
		{
			if (f.inv > 0) f.inv--;
			if ((f.hp ?? HPM(f)) < HPM(f) && !f.ko && ++f.hpT >= 8)
			{
				f.hp++;
				f.hpT = 0;
				fx(f.x, f.y, "+♥", "#ff8fa8");
			}
		}
		for (const f of fr)
		{
			if (f.rider)
			{
				f.wet = WMAX;
				f.food = 10;
				f.ft = FOODT;
				continue;
			}
			if (f.medic && !out(f)) for (const o of fr) if (o !== f && o.ko && cheb(o, f) <= 1) revive(o, f);
			if (out(f)) continue;
			moist(f, false);
			if (f.magnet) for (const fl of G.flies.filter((q) => cheb(q, f) <= 2)) eat(f, fl);
			if (f.wet == 3) fx(f.x, f.y, "Thirsty!", "#9fd4ff");
			if (f.wet <= 0)
			{
				f.wet = 0;
				f.dried = true;
				f.tg = null;
				log(`${f.name} dried out and can't move!`);
				G.banner =
				{
					text: `${f.name} dried out!`,
					sub:
						fr.length > 1
							? `Another frog must fill up in water, then lick ${f.name}`
							: "No one is left to bring water...",
					t: 0,
				};
				sfx("warn");
			}
			f.ft -= f.eatM || 1;
			if (f.ft <= 0)
			{
				f.ft += FOODT;
				f.food = Math.max(f.god && f.pf ? 4 : 0, f.food - 1);
				if (f.food == 1) fx(f.x, f.y, "Hungry!", "#ffc27a");
			}
			if (f.food <= 0 && !f.starved)
			{
				f.food = 0;
				f.starved = true;
				f.tg = null;
				log(`${f.name} is too hungry to move!`);
				G.banner =
				{
					text: `${f.name} is starving!`,
					sub:
						fr.length > 1
							? `Another frog must lick ${f.name} to share food`
							: "No one is left to bring food...",
					t: 0,
				};
				sfx("warn");
			}
		}

		worldStep(g, fr);

		// 6. predators
		for (const e of g.enemies)
			if (e.tel)
			{
				const hit = fr.filter(
					(f) => !f.ko && tile(f.x, f.y) != "r" && e.tel.some(([x, y]) => x == f.x && y == f.y),
				);
				g.strikes.push(
					{
						tiles: e.tel,
						t: 0,
					},
				);
				hit.forEach((f) => knock(f, "was snatched by the heron"));
				if (!hit.length) log("The heron strikes... and misses!");
				e.tel = null;
			}
		for (const e of [...g.enemies])
		{
			if (e.stun > 0)
			{
				e.stun--;
				continue;
			}
			if (winter) continue;
			if (owner(e.x, e.y) == "F" && g.turn % 2 && !e.angry) continue;
			if (g.turn % 2 && fr.some((q) => q.slow && !q.ko && cheb(q, e) <= 2)) continue;
			const home = e.angry
				?
					{
						x: e.x,
						y: e.y,
					}
				:
					{
						x: e.hx,
						y: e.hy,
					};
			if (e.type == "heron")
			{
				if (night) continue;
				if (e.cd > 0)
				{
					e.cd--;
					continue;
				}
				const c = fr.filter((f) => !f.ko && tile(f.x, f.y) != "r" && cheb(f, home) <= 5);
				if (c.length)
				{
					const f = pick(c),
						ox = f.x - rnd(2),
						oy = f.y - rnd(2);
					e.tel = [
						[ox, oy],
						[ox + 1, oy],
						[ox, oy + 1],
						[ox + 1, oy + 1],
					];
					e.cd = 3;
					log(`A heron's shadow falls near ${f.name}. Hop out of it!`);
					sfx("warn");
				}
				continue;
			}
			const terr = e.type == "snake" ? landy : swim,
				leash = e.angry ? 25 : e.type == "pike" && night ? 7 : 5;
			const ok = (x, y) => terr(x, y) && chebXY(home, x, y) <= leash && !enemyAt(x, y);
			let st = stepToward(
				e,
				ok,
				fr.filter(
					(f) =>
						!f.ko &&
						terr(f.x, f.y) &&
						cheb(f, home) <= leash &&
						(!f.glass || Math.abs(f.x - e.x) + Math.abs(f.y - e.y) <= 1),
				),
			);
			if (!st && !e.angry && (e.x != e.hx || e.y != e.hy))
				st = stepToward(e, (x, y) => ok(x, y) || (x == e.hx && y == e.hy), [home]);
			if (!st && Math.random() < 0.3) st = wander(e, ok);
			if (st)
			{
				e.x = st[0];
				e.y = st[1];
				const f = fr.find((f) => !f.ko && !f.rider && covers(f, e.x, e.y));
				if (f)
				{
					if (SZ(f) > 1)
					{
						fx(e.x, e.y, "Squashed!", "#ffd28a");
						log(`The ${NAME[e.type]} runs into ${f.name} and gets squashed!`);
						kill(e);
					}
					else
					{
						knock(f, e.type == "snake" ? "was caught by a snake" : "was gulped by a pike");
						e.stun = 2;
						if (f.thorn)
						{
							fx(e.x, e.y, "Poison skin!", "#c7ff6b");
							hurt(e, 1);
						}
					}
				}
			}
		}
		fr.forEach((f) =>
		{
			if (f.ko && !f.fresh)
			{
				f.ko--;
				if (f.ko <= 0)
				{
					f.ko = 1;
					f.lost = true;
				}
			}
			f.fresh = false;
		});
		for (const f of fr)
			if (f.lost || f.dead)
			{
				const why = f.dead || "was never rescued";
				f.gone = why;
				g.frogs = g.frogs.filter((z) => z !== f);
				log(`${f.name} ${why}. Farewell, little frog.`);
				G.banner =
				{
					text: `${f.name} ${why}.`,
					sub: g.frogs.length ? "The others must carry on" : "",
					t: 0,
				};
				sfx("ko");
			}

		clockStep(g);

		g.acts = {};
		if (!q) g.tm = {};
		const why = !g.frogs.length
			? "Every frog is gone."
			: g.frogs.every(out)
				? g.frogs.length > 1
					? "Every frog is down at once."
					: `${g.frogs[0].name} is down with no one left to help.`
				: null;
		hud();
		if (q)
		{
			if (why) end(why);
			return;
		}
		setTimeout(
			() =>
			{
				if (why) end(why);
				else
				{
					g.busy = false;
					hud();
					checkReady();
				}
			},
			why ? 900 : 380,
		);
	}

	/* ---------- versus (real time) ---------- */
	function actNow(f, a)
	{
		const g = G,
			now = performance.now();
		if (f.cd > now || out(f)) return;
		f.cd = now + (f.quick ? 120 : 230);
		const others = g.frogs.filter((o) => o !== f),
			ps = others.map((o) => (
			{
				x: o.x,
				y: o.y,
			}));
		if (a.type == "hop")
		{
			f.face = a.dir;
			const [dx, dy] = DIRS[a.dir];
			let h = null;
			const free = (x, y) => fitsT(f, x, y) && !others.some((o) => overlap(f, x, y, o, o.x, o.y));
			for (const k of jumps(f, a.far))
			{
				const x = f.x + dx * k,
					y = f.y + dy * k;
				if (free(x, y) && tetherOK(x, y, ps))
				{
					h = [x, y, k];
					break;
				}
			}
			if (!h)
			{
				g.bump.add(K(f.x + dx, f.y + dy));
				if (a.far) g.bump.add(K(f.x + 2 * dx, f.y + 2 * dy));
				fx(f.x, f.y, tetherOK(f.x + dx, f.y + dy, ps) ? "Blocked!" : "Too far!");
				return;
			}
			for (let j = 1; j < h[2]; j++) foot(f, f.x + dx * j, f.y + dy * j).forEach(([p, q]) => claimFor(f, p, q));
			const sl = slide(h[0], h[1], dx, dy, ps, f);
			let [x, y] = sl;
			if (!free(x, y))
			{
				x = h[0];
				y = h[1];
			}
			else sl.trail.forEach(([a, b]) => foot(f, a, b).forEach(([p, q]) => claimFor(f, p, q, true)));
			f.x = x;
			f.y = y;
			smash(f);
			claim(f);
			eatAt(f);
			sfx("hop");
			loopClaim(f);
		}
		else if (a.type == "tongue")
		{
			f.face = a.dir;
			const [dx, dy] = DIRS[a.dir],
				R = f.tr || 5;
			let len = R + 0.2;
			for (let d = 1; d <= R; d++)
			{
				const cs = tcells(f, dx, dy, d).filter(([x, y]) => tile(x, y) != "k");
				if (!cs.length)
				{
					len = d - 0.55;
					break;
				}
				let o = null,
					fl = null;
				for (const [x, y] of cs)
				{
					o = o || others.find((q) => covers(q, x, y));
					fl = fl || snackAt(x, y);
				}
				if (o)
				{
					len = d;
					if (o.glass) fx(o.x, o.y, "Slippery!", "#cfefff");
					else if (f.dmg > 1 && !f.claw)
					{
						o.cd = now + 1500;
						fx(o.x, o.y, "Poisoned!", "#c7ff6b");
						log(`${f.name}'s poison lick freezes ${o.name}!`);
					}
					else
					{
						const [nx, ny] = tcell(f, dx, dy, 1);
						if (d > 1 && SZ(o) == 1 && fitsT(o, nx, ny) && !occFrog(nx, ny))
						{
							o.x = nx;
							o.y = ny;
							fx(o.x, o.y, "Yoink!", "#ffb3c7");
							log(`${f.name} yanks ${o.name} over!`);
						}
					}
					break;
				}
				if (fl)
				{
					len = d;
					eat(f, fl);
					break;
				}
			}
			f.tg =
			{
				dx,
				dy,
				len: len + (SZ(f) - 1) / 2,
				t: 0,
			};
			sfx("tongue");
		}
		else
		{
			let n = 0;
			const r = f.peep ? 3 : f.chorus ? 2 : 1,
				z = SZ(f);
			for (let y = f.y - r; y < f.y + z + r; y++)
				for (let x = f.x - r; x < f.x + z + r; x++)
				{
					const ex = Math.max(0, f.x - x, x - (f.x + z - 1)),
						ey = Math.max(0, f.y - y, y - (f.y + z - 1));
					if (ex + ey < 1 || ex + ey > r) continue;
					if (owner(x, y) == null && tile(x, y) != "k")
					{
						claimFor(f, x, y, true);
						n++;
					}
				}
			fx(f.x, f.y, n ? `Ribbit! +${n}` : "Ribbit", "#ffe066");
			sfx("croak");
			if (n) loopClaim(f);
		}
		hud();
	}
	function aiVs(f)
	{
		const dirs = Object.keys(DIRS),
			others = G.frogs.filter((o) => o !== f),
			tag = "P" + f.i,
			ps = others.map((o) => (
			{
				x: o.x,
				y: o.y,
			}));
		for (const d of dirs)
		{
			const [dx, dy] = DIRS[d];
			for (let k = 1; k <= (f.tr || 5); k++)
			{
				const [x, y] = tcell(f, dx, dy, k);
				if (!seenT(x, y) || tile(x, y) == "k" || occFrog(x, y)) break;
				if (snackAt(x, y))
					return {
						type: "tongue",
						dir: d,
					};
			}
		}
		const water = f.wet < WMAX ? findWater(f) : null,
			wd = water ? Math.abs(water.x - f.x) + Math.abs(water.y - f.y) : 99,
			lost = !water && f.wet <= 7;
		let goal = null;
		if (water && (f.wet <= Math.ceil(wd / 2) + 4 || (wd <= 3 && f.wet <= WMAX - 4))) goal = water;
		else if (f.food <= 4) goal = nearSnack(f);
		if (!goal && "wi".includes(tile(f.x, f.y)) && f.wet < WMAX - 1 && f.food > 3) return null;
		if (!goal && Object.values(DIRS).filter(([dx, dy]) => !seenT(f.x + dx, f.y + dy)).length >= 3)
			return {
				type: "croak",
			};
		const c = mid(),
			gd = (x, y) => (goal ? Math.abs(x - goal.x) + Math.abs(y - goal.y) : 0),
			pd = pathDir(f, goal);
		let best = null,
			bs = -1e9,
			bestFar = true;
		for (const d of dirs)
			for (const far of [true, false])
			{
				const [dx, dy] = DIRS[d],
					h = blindLand(f, dx, dy, ps, far);
				if (!h || (far && h[2] < (f.hop || 2))) continue;
				const [x, y] = h;
				let s = Math.random() * 3;
				const v = (a, b) => (!seenT(a, b) ? (lost ? 18 : 6) : owner(a, b) !== tag ? 5 : 0);
				s += v(x, y);
				if (h[2] == 2) s += v(f.x + dx, f.y + dy) * 0.7;
				if (goal) s += (gd(f.x, f.y) - gd(x, y)) * 12;
				if (pd === d) s += far ? 14 : 30;
				if (!goal && !lost)
					s -= Math.max(0, Math.abs(x - c.x) - 4) * 2 + Math.max(0, Math.abs(y - c.y) - 3) * 2;
				if (s > bs)
				{
					bs = s;
					best = d;
					bestFar = far;
				}
			}
		return best
			?
				{
					type: "hop",
					dir: best,
					far: bestFar,
				}
			:
				{
					type: "croak",
				};
	}
	function vsTick()
	{
		const g = G,
			fr = g.frogs;
		g.turn++;
		for (const f of fr)
		{
			moist(f, true);
			if (f.magnet) for (const fl of G.flies.filter((q) => cheb(q, f) <= 2)) eat(f, fl);
			if (f.wet == 3) fx(f.x, f.y, "Thirsty!", "#9fd4ff");
			if (f.wet <= 0) f.dead = "dried out";
			f.ft -= f.eatM || 1;
			if (f.ft <= 0)
			{
				f.ft += FOODT;
				f.food = Math.max(f.god && f.pf ? 4 : 0, f.food - 1);
				if (f.food == 1) fx(f.x, f.y, "Hungry!", "#ffc27a");
			}
			if (f.food > 0) f.starve = 0;
			else if (!f.starve)
			{
				f.starve = 3;
				fx(f.x, f.y, "Starving!", "#ff8fa8");
				log(`${f.name} is starving! Eat a fly fast.`);
				sfx("warn");
			}
			else if (--f.starve <= 0) f.dead = "starved";
			if (!f.dead) f.pts++;
		}
		const dr = drought(g);
		if (dr > 0)
		{
			if (!g.dryLog)
			{
				g.dryLog = 1;
				log("A long dry spell begins. Water and food are getting scarce!");
				G.banner =
				{
					text: "Drought!",
					sub: "Ponds are drying up and snacks are getting scarce",
					t: 0,
				};
				sfx("warn");
			}
			for (let k = 0; k < Math.ceil(dr); k++)
				if (Math.random() < Math.min(0.95, 0.35 * dr))
				{
					const w = visCells((x, y) => "wp".includes(base(x, y)) && !occFrog(x, y));
					if (w.length)
					{
						const [x, y] = pick(w);
						g.ov.set(K(x, y), "m");
						g.sink.delete(K(x, y));
					}
				}
		}
		worldStep(g, fr);
		clockStep(g);
		const dead = fr.filter((f) => f.dead);
		if (dead.length)
		{
			dead.forEach((f) => (f.gone = f.dead));
			g.frogs = fr.filter((f) => !f.dead);
			const surv = g.frogs.slice().sort((a, b) => total(b) - total(a)),
				w = surv[0];
			const why = `${dead.map((f) => `${f.name} ${f.dead}`).join(" and ")}.`;
			hud();
			end(why, w);
			return;
		}
		hud();
	}
	function moist(f, vs)
	{
		const ts = foot(f, f.x, f.y).map(([x, y]) => tile(x, y));
		if (ts.some((t) => t == "w" || t == "i"))
		{
			f.wet = WMAX;
			return;
		}
		if (ts.some((t) => t == "p"))
		{
			f.wet = Math.min(WMAX, f.wet + 3);
			return;
		}
		if (f.soak && ts.some((t) => t == "m" || t == "r"))
		{
			f.wet = Math.min(WMAX, f.wet + 1);
			return;
		}
		const soft = ts.every((t) => t == "m" || t == "r" || t == "t"),
			b = vs ? (soft ? (G.turn % 4 == 0 ? 1 : 0) : G.turn % 2 == 0 ? 1 : 0) : soft ? G.turn % 2 : 1;
		f.dAcc = (f.dAcc || 0) + b * (f.dry || 1);
		const l = Math.floor(f.dAcc);
		f.dAcc -= l;
		f.wet = Math.max(f.god && f.pw ? 4 : 0, f.wet - l);
	}
	function worldStep(g, fr)
	{
		const winter = g.season == 3;
		if (g.season == 2)
		{
			let n = 0;
			g.own.forEach((v, k) =>
			{
				if (typeof v != "string" || n >= 4) return;
				const [x, y] = k.split(",").map(Number);
				if (tile(x, y) == "t")
				{
					g.ov.set(k, "g");
					n++;
					g.leaves = g.leaves || [];
					g.leaves.push(
						{
							x,
							y,
							t: 0,
						},
					);
				}
			});
		}
		if (!winter)
		{
			for (const p of g.plants) p.age++;
			const dr = drought(g),
				cap = Math.round(((g.mode == "vs" ? 10 : 6) + (g.season == 1 ? 3 : 0)) / (1 + dr));
			if (g.plants.length < cap && Math.random() < 0.55 / (1 + dr)) spawnPlant(0);
		}
		{
			g.plants = g.plants.filter(
				(p) =>
					g.frogs.some((o) => Math.abs(p.x - o.x) <= ZW && Math.abs(p.y - o.y) <= ZH) &&
					(p.kind != "cress" || tile(p.x, p.y) == "w"),
			);
		}

		if (!winter)
		{
			g.sink.forEach((v, k) =>
			{
				if (v > 1)
				{
					g.sink.set(k, v - 1);
					return;
				}
				g.sink.delete(k);
				const [x, y] = k.split(",").map(Number);
				if (base(x, y) == "p")
				{
					g.ov.set(k, "w");
					const f = fr.find((f) => covers(f, x, y));
					if (f)
					{
						log(`${f.name}'s lily pad sinks! Splash!`);
						sfx("splash");
					}
				}
			});
			if (Math.random() < Math.min(0.7, (g.season == 2 ? 0.5 : 0.3) + 0.02 * g.day))
			{
				const pads = visCells((x, y) => base(x, y) == "p" && !g.sink.has(K(x, y))),
					under = pads.filter(([x, y]) => occFrog(x, y));
				const c = under.length && Math.random() < 0.5 ? pick(under) : pads.length ? pick(pads) : null;
				if (c) g.sink.set(K(c[0], c[1]), 3);
			}
			if (g.season != 1 && Math.random() < 0.4)
			{
				const w = visCells(
					(x, y) => base(x, y) == "w" && !enemyAt(x, y) && !occFrog(x, y) && !g.fix.has(K(x, y)),
				);
				if (w.length)
				{
					const [x, y] = pick(w);
					g.ov.set(K(x, y), "p");
				}
			}
			if (g.season == 1 && Math.random() < 0.6)
			{
				const w = visCells(
					(x, y) =>
						"wp".includes(base(x, y)) &&
						!enemyAt(x, y) &&
						!g.fix.has(K(x, y)) &&
						Object.values(DIRS).some(([dx, dy]) => "gm".includes(base(x + dx, y + dy))),
				);
				if (w.length)
				{
					const [x, y] = pick(w);
					g.ov.set(K(x, y), "m");
					g.sink.delete(K(x, y));
				}
			}
		}
		for (const fl of g.flies)
		{
			if (Math.random() < 0.5)
			{
				const s = wander(fl, (x, y) => typeof owner(x, y) == "string" && tile(x, y) != "k" && !flyAt(x, y));
				if (s)
				{
					fl.x = s[0];
					fl.y = s[1];
				}
			}
		}
		fr.forEach(eatAt);
	}
	function clockStep(g)
	{
		if (g.croakCd > 0) g.croakCd--;
		if (g.turn % DAYLEN == 0)
		{
			g.day++;
			sfx("day");
			if (g.mode == "vs")
			{
				g.frogs.forEach((f) => (f.pts += 50));
				log(`Day ${g.day} begins. +50 to every frog still hopping!`);
			}
			else
			{
				g.score += 100;
				log(`Day ${g.day} begins. +100 for making it through the night!`);
			}
			const ns = Math.floor((g.day - 1) / 2) % 4;
			if (ns != g.season)
			{
				g.season = ns;
				applySeason(ns);
			}
		}
		else if (g.turn % DAYLEN == NIGHT) log("Night falls. Stay close to each other and watch the water.");
		if (g.frogs.length) ensureChunks();
		g.flies = g.flies.filter((f) => g.frogs.some((o) => Math.abs(f.x - o.x) <= ZW && Math.abs(f.y - o.y) <= ZH));
		const nt = g.turn % DAYLEN >= NIGHT,
			vs = g.mode == "vs",
			fMax = vs
				? Math.min(20, (g.season == 3 ? 3 : 7) + Math.floor(g.terr / 8))
				: Math.min(14, (g.season == 3 ? 3 : 6) + Math.floor(g.terr / 12));
		const dr = drought(g),
			sm = g.season == 1 ? 3 : 1;
		for (let k = 0; k < 2 * sm; k++)
			if (g.flies.length < (fMax * sm) / (1 + dr) && Math.random() < (vs ? 0.9 : 0.8) / (1 + dr))
				spawnFly(nt && g.season != 3, g.season == 1 && Math.random() < 0.5);
	}
	function applySeason(s)
	{
		const g = G;
		if (s == 0)
		{
			g.ov.clear();
			g.sink.clear();
			log("Spring! The ice melts and fresh lily pads bloom.");
		}
		else if (s == 1)
		{
			log("Summer! Mosquitoes are hatching and bugs are everywhere. The sun dries the pond into mud.");
			G.banner =
			{
				text: "Summer!",
				sub: "Mosquitoes are out: three times the bugs to eat",
				t: 0,
			};
		}
		else if (s == 2)
		{
			log("Fall! The pond turns orange and the trees on your land come down.");
			G.banner =
			{
				text: "Fall!",
				sub: "Leaves blow away and trees on your land are cleared",
				t: 0,
			};
			g.flies.forEach((f) => (f.mosq = false));
		}
		else
		{
			g.sink.clear();
			g.enemies.forEach((e) => (e.tel = null));
			log("Winter! The pond freezes. Predators sleep: a perfect time to raid their lairs.");
		}
	}

	/* ---------- menu, setup ---------- */
	const MODES = [
		["off", "Off"],
		["human", "Player"],
		["ai", "CPU"],
	];
	const MDESC =
	{
		coop: "Co-op: play together in real time, fight predator lairs, rescue each other. 1 to 4 frogs.",
		vs: "Versus: real time, no predators. Steal each other's land and eat flies. The game ends when time runs out or a frog dies, and the frog with the most points still hopping wins. 2 to 4 frogs.",
	};
	function fixCfg()
	{
		if (cfg.every((c) => c == "off")) cfg[0] = "human";
		if (mode == "vs" && cfg.filter((c) => c != "off").length < 2) cfg[cfg.findIndex((c) => c == "off")] = "ai";
	}
	const cpuNo = (c, i) => c.slice(0, i).filter((v) => v == "ai").length + 1;
	const CPUSP = () => Object.keys(SPECIES).filter((k) => !SPECIES[k].hidden && !SPECIES[k].secret);
	function slotsHTML()
	{
		return `<div class="slots">${SLOTS.slice(0, 4)
			.map(
				(S, i) =>
					`<div class="srow"><select class="colsel" data-col="${i}" aria-label="Color for frog ${i + 1}" style="--c:${COLORS[cols[i]][1]}">${COLORS.map((C, k) => `<option value="${k}" ${k == cols[i] ? "selected" : ""}>${C[0]}</option>`).join("")}</select>${cfg[i] == "ai" ? `<span class="cpun">CPU ${cpuNo(cfg, i)}</span>` : `<input class="nm" data-n="${i}" value="${esc(names[i])}" maxlength="12" aria-label="Name for the ${["green", "orange", "purple", "yellow"][i]} frog">`}<select class="spsel" data-sp="${i}" aria-label="Species for ${cfg[i] == "ai" ? "the CPU" : esc(names[i])}">${(cfg[i] == "ai" ? CPUSP() : prof(names[i]).owned).map((k) => `<option value="${k}" ${spc[i] == k ? "selected" : ""}>${SPECIES[k].name}</option>`).join("")}</select>${spc[i] == "god" && cfg[i] != "ai" && prof(names[i]).owned.includes("god") ? `<label class="gsz">Size <input type="number" min="4" max="30" step="1" value="${godSz[i]}" data-gs="${i}" aria-label="God Frog size">×${godSz[i]}</label>` : ""}<div class="seg" role="group" aria-label="${esc(names[i])}">${MODES.map(
						([v, l]) => `<button data-s="${i}" data-v="${v}" aria-pressed="${cfg[i] == v}">${l}</button>`,
					).join("")}</div></div>`,
			)
			.join("")}</div>`;
	}
	let lastMenu = ["Frogs", ""];
	function menu(title, body)
	{
		lastMenu = [title, body];
		$("#ovc").classList.remove("wide");
		$("#ovc").innerHTML = `<h2>${title}</h2>${body}<p class="bankline">${cfg
			.map((c, i) =>
				c == "human"
					? `<span>${esc(names[i])}: <b class="bk" data-i="${i}">${prof(names[i]).bank.toLocaleString()}</b></span>`
					: "",
			)
			.filter(Boolean)
			.join(
				" · ",
			)} <button class="btn sm alt" id="shopbtn">Frog shop</button> <button class="btn sm alt" id="resetbtn">Reset progress</button></p><div class="seg mode" role="group" aria-label="Game mode"><button data-m="coop" aria-pressed="${mode == "coop"}">Co-op</button><button data-m="vs" aria-pressed="${mode == "vs"}">Versus</button></div>
    <div class="seg mode tsel" role="group" aria-label="Versus time limit" ${mode == "vs" ? "" : "hidden"}>${[2, 3, 5, 0].map((t) => `<button data-t="${t}" aria-pressed="${vsMin == t}">${t ? t + " min" : "Endless"}</button>`).join("")}</div>
    <p class="lbl" id="mdesc">${MDESC[mode]}</p>
    <div class="seg mode" role="group" aria-label="Screen"><button data-sv="0" aria-pressed="${!splitPref}">Auto split</button><button data-sv="1" aria-pressed="${splitPref}">Always split</button></div>${slotsHTML()}<div class="online" id="online">${onlineHTML()}</div>${goHTML()}<div id="chatdock"></div>`;
		$("#ov").hidden = false;
		if ($("#go")) $("#go").onclick = start;
		$("#shopbtn").onclick = shop;
		$("#resetbtn").onclick = resetView;
	}
	function resetView()
	{
		$("#ovc").classList.remove("wide");
		$("#ovc").innerHTML =
			`<h2>Reset progress</h2><p>Erase a player's points bank and frogs, or everyone's. This can't be undone.</p>
    <p class="bankline"><label>Player <select class="spsel" id="rwho">${names.map((n, i) => `<option value="${i}">${esc(n)} (${prof(n).bank.toLocaleString()} points, ${prof(n).owned.length} frog${prof(n).owned.length > 1 ? "s" : ""})</option>`).join("")}</select></label></p>
    <div class="bankline"><button class="btn alt" id="r1">Reset this player</button><button class="btn alt" id="rall">Reset everyone</button></div>
    <p class="bought" id="rmsg"></p><button class="btn" id="back2">Back</button>`;
		const sure = (b, txt) =>
		{
			if (b.dataset.sure) return true;
			b.dataset.sure = 1;
			b.textContent = txt;
			b.style.background = "#d9343f";
			b.style.color = "#fff";
			return false;
		};
		$("#r1").onclick = (e) =>
		{
			const n = names[+$("#rwho").value];
			if (!unlocked(n))
			{
				askPw(n);
				return;
			}
			if (!sure(e.currentTarget, `Tap again to erase ${n}`)) return;
			delete profiles[pkey(n)];
			names.forEach((m, i) =>
			{
				if (pkey(m) == pkey(n)) spc[i] = "common";
			});
			saveShop();
			resetView();
			$("#rmsg").textContent = `${n}'s progress was reset.`;
			sfx("ko");
		};
		$("#rall").onclick = (e) =>
		{
			if (!sure(e.currentTarget, "Tap again to erase everyone")) return;
			let kept = 0;
			for (const k in profiles)
			{
				const p = profiles[k];
				if (!p.pw || PWU[k] === p.pw.h) delete profiles[k];
				else kept++;
			}
			spc = ["common", "common", "common", "common"];
			best = 0;
			try
			{
				localStorage.setItem("frogs-best", "0");
			}
			catch (x)
			{
			}
			saveShop();
			resetView();
			$("#rmsg").textContent = kept
				? `Everyone's progress was reset, except ${kept} name${kept > 1 ? "s" : ""} with a password not typed on this computer.`
				: "Everyone's progress was reset.";
			sfx("ko");
			if (G) hud();
		};
		$("#back2").onclick = () => menu(...lastMenu);
	}
	function shop()
	{
		const P = prof(names[shopper]),
			bank = P.bank,
			owned = P.owned;
		const SPECIAL =
		{
			common: "All-rounder",
			leopard: "Long hops",
			tree: "Climbs trees and rocks",
			horned: "Double food and points from snacks",
			wood: "Dries out half as fast",
			chorus: "Bigger croaks, Big Croak alone",
			dart: "Poison: double damage, freezes rivals",
			darwin: "Wakes fainted frogs next to it",
			peeper: "Croak grabs tiles 3 away",
			marsupial: "Shares double water and food",
			hourglass: "Slows nearby predators",
			golden: "+25% points banked",
			tomato: "4 hearts, short tongue",
			cane: "5 hearts, dries slowly",
			rocket: "Moves twice as often",
			burrow: "Grabs tiles next to where it lands",
			paradox: "Licks stun twice as long",
			mossy: "Licks heal friends",
			pacman: "Food drops half as fast",
			redeye: "Dodges 1 in 3 bites, sits in trees",
			holder: "Marsh and reeds refill it",
			turtle: "Long safe time after a bite",
			straw: "Bites hurt the predator",
			fruit: "Double food and water from plants",
			night: "Hops 3 at night",
			pumpkin: "Pulls in nearby flies",
			purple: "Safe from bites on your land",
			rain: "Barely dries out, short tongue",
			cricket: "Hops 5, short tongue",
			mantella: "Poison: double damage, long tongue",
			hairy: "Claws: triple damage, dries faster",
			goliath: "Hops 3, double damage and snacks",
			glass: "Hidden from predators, licks slip off",
			flying: "Glides, perches in trees, no ice sliding",
			bull: "Smashes trees and rocks, hardest stomp",
		};
		const bar = (v, m, c) =>
			`<span class="cb"><i style="width:${Math.round((v / m) * 100)}%;background:${c}"></i></span>${v}`;
		const use = (v) =>
			v < 1 ? '<span class="lo">Half</span>' : v > 1 ? '<span class="hi">Double</span>' : "Normal";
		const chart = `<div class="scroll"><table class="chart"><thead><tr><th>Frog</th><th>Cost</th><th>Size</th><th>Step</th><th>Hop</th><th>Tongue</th><th>Water use</th><th>Food use</th><th>Special</th></tr></thead><tbody>${Object.entries(
			SPECIES,
		)
			.filter(([k, S]) => !S.hidden && (!S.secret || owned.includes(k)))
			.map(([k, S]) =>
			{
				const p = S.p;
				return `<tr class="${owned.includes(k) ? "owned" : ""}"><td><b>${S.name}</b></td><td>${S.cost ? S.cost.toLocaleString() : "Free"}${owned.includes(k) ? " ✓" : ""}</td><td>${(p.sz || 1) > 1 ? "2x2" : "1x1"}</td><td>${(p.sz || 1) > 1 ? 2 : 1}</td><td>${bar(p.hop || 2, 5, "#f2bd1d")}</td><td>${bar(p.tr || 5, 7, "#e2557a")}</td><td>${use(p.dry || 1)}</td><td>${use(p.eatM || 1)}</td><td>${SPECIAL[k]}</td></tr>`;
			})
			.join("")}</tbody></table></div>`;
		$("#ovc").classList.add("wide");
		$("#ovc").innerHTML =
			`<h2>Frog shop</h2><p class="bankline"><label>Shopping as <select class="spsel" id="shopper">${names.map((n, i) => `<option value="${i}" ${i == shopper ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label> Bank: <b>${bank.toLocaleString()}</b> points</p>${chart}
    <div class="shop">${Object.entries(SPECIES)
		.filter(([k, S]) => !S.hidden && (!S.secret || owned.includes(k)))
		.map(
			([k, S]) =>
				`<div class="item"><div><b>${S.name}</b><small>${S.desc}</small></div>${owned.includes(k) ? '<span class="own">Owned</span>' : `<button class="btn sm" data-buy="${k}" ${bank < S.cost ? "disabled" : ""}>${S.cost.toLocaleString()}${bank < S.cost ? `<small>need ${(S.cost - bank).toLocaleString()} more</small>` : ""}</button>`}</div>`,
		)
		.join("")}</div>
    <p class="lbl">Each player has their own bank and frogs. Every game adds points to each player's bank: the team score in Co-op, or that player's own points in Versus. Pick a species for each frog on the setup screen.</p>
    <div class="bankline"><button class="btn" id="back">Back</button><button class="btn alt sm" id="reset">Reset ${esc(names[shopper])}'s progress</button></div>`;
		$("#back").onclick = () => menu(...lastMenu);
		$("#reset").onclick = (e) =>
		{
			const b = e.currentTarget,
				n = names[shopper];
			if (!unlocked(n))
			{
				askPw(n);
				return;
			}
			if (!b.dataset.sure)
			{
				b.dataset.sure = 1;
				b.textContent = `Tap again to erase ${n}'s bank and frogs`;
				b.style.background = "#d9343f";
				b.style.color = "#fff";
				return;
			}
			delete profiles[pkey(n)];
			names.forEach((m, i) =>
			{
				if (pkey(m) == pkey(n)) spc[i] = "common";
			});
			saveShop();
			shop();
			const m = document.createElement("p");
			m.className = "bought";
			m.textContent = `${n}'s progress was reset: 0 points and only the Common frog.`;
			$("#ovc").insertBefore(m, $("#ovc .scroll"));
			sfx("ko");
		};
		$("#shopper").onchange = (e) =>
		{
			shopper = +e.target.value;
			shop();
		};
	}
	$("#ov").addEventListener("change", (ev) =>
	{
		if (ev.target.closest(".nm"))
		{
			setTimeout(() =>
			{
				const ae = document.activeElement;
				if (
					!$("#ov").hidden &&
					$("#pwbox").hidden &&
					$("#ovc .slots") &&
					!(ae && ae.closest && ae.closest("#ovc input,#ovc select"))
				)
					menu(...lastMenu);
			}, 250);
			return;
		}
		const cs = ev.target.closest("[data-col]");
		if (cs)
		{
			cols[+cs.dataset.col] = Math.max(0, Math.min(15, +cs.value | 0));
			try
			{
				localStorage.setItem("frogs-colors", JSON.stringify(cols));
			}
			catch (e)
			{
			}
			menu(...lastMenu);
			return;
		}
		const gs = ev.target.closest("[data-gs]");
		if (gs)
		{
			const i = +gs.dataset.gs;
			godSz[i] = Math.max(4, Math.min(30, Math.round(+gs.value) || 4));
			try
			{
				localStorage.setItem("frogs-godsize", JSON.stringify(godSz));
			}
			catch (e)
			{
			}
			menu(...lastMenu);
			return;
		}
		const sl = ev.target.closest(".spsel[data-sp]");
		if (!sl) return;
		const was = spc[+sl.dataset.sp];
		spc[+sl.dataset.sp] = sl.value;
		saveShop();
		if (was == "god" || sl.value == "god") menu(...lastMenu);
	});
	$("#ov").addEventListener("click", (ev) =>
	{
		const b = ev.target.closest("[data-buy]");
		if (!b || b.disabled) return;
		const k = b.dataset.buy,
			S = SPECIES[k];
		const P = prof(names[shopper]);
		if (S.secret || P.bank < S.cost || P.owned.includes(k)) return;
		if (!unlocked(names[shopper]))
		{
			askPw(names[shopper]).then((ok) =>
			{
				if (ok) b.click();
			});
			return;
		}
		P.bank -= S.cost;
		P.owned.push(k);
		saveShop();
		sfx("win");
		shop();
		const m = document.createElement("p");
		m.className = "bought";
		m.textContent = `${names[shopper]} bought a ${S.name}! Pick it for ${names[shopper]}'s frog on the setup screen.`;
		$("#ovc").insertBefore(m, $("#ovc .shop"));
		if (G) hud();
	});
	function award(g)
	{
		if (!g || g.banked || g.idle) return "";
		g.banked = true;
		const out = [];
		for (const f of g.all.filter((f) => !f.ai && (!g.net || f.i == NET.slot)))
		{
			const e = Math.round((g.mode == "vs" ? total(f) : g.score) * (f.gold ? 1.25 : 1));
			prof(f.name).bank += e;
			out.push(`+${e.toLocaleString()} to ${esc(f.name)}`);
		}
		saveShop();
		return out.length ? out.join(" · ") + " (pond banks)" : "";
	}
	$("#ov").addEventListener("input", (ev) =>
	{
		const n = ev.target.closest(".nm");
		if (!n) return;
		const i = +n.dataset.n;
		names[i] = n.value.trim().slice(0, 12) || SLOTS[i].name;
		prunePW();
		try
		{
			localStorage.setItem("frogs-names", JSON.stringify(names));
		}
		catch (e)
		{
		}
	});
	$("#ov").addEventListener("click", (ev) =>
	{
		const b = ev.target.closest(".seg button");
		if (!b) return;
		if (b.dataset.sv !== undefined)
		{
			splitPref = b.dataset.sv == "1";
			try
			{
				localStorage.setItem("frogs-split", splitPref ? "1" : "0");
			}
			catch (e)
			{
			}
			$("#ov")
				.querySelectorAll("[data-sv]")
				.forEach((x) => x.setAttribute("aria-pressed", (x.dataset.sv == "1") == splitPref));
			return;
		}
		if (b.dataset.t)
		{
			vsMin = +b.dataset.t;
			try
			{
				localStorage.setItem("frogs-vsmin", vsMin);
			}
			catch (e)
			{
			}
			$("#ov")
				.querySelectorAll(".tsel button")
				.forEach((x) => x.setAttribute("aria-pressed", +x.dataset.t == vsMin));
			return;
		}
		if (b.dataset.m)
		{
			mode = b.dataset.m;
			$("#ov").querySelector(".tsel").hidden = mode != "vs";
			try
			{
				localStorage.setItem("frogs-mode", mode);
			}
			catch (e)
			{
			}
			fixCfg();
			$("#ov")
				.querySelectorAll(".mode button")
				.forEach((x) => x.setAttribute("aria-pressed", x.dataset.m == mode));
			$("#mdesc").textContent = MDESC[mode];
		}
		else
		{
			const i = +b.dataset.s;
			cfg[i] = b.dataset.v;
			if (cfg.every((c) => c == "off")) cfg[i == 0 ? 1 : 0] = "human";
			fixCfg();
		}
		try
		{
			localStorage.setItem("frogs-cfg", JSON.stringify(cfg));
		}
		catch (e)
		{
		}
		$("#ov").querySelector(".slots").outerHTML = slotsHTML();
	});
	function end(why, winner)
	{
		const g = G;
		g.over = true;
		g.busy = true;
		if (g.net && NET.role == "host")
			NET.end =
			{
				why,
				w: winner ? winner.i : -1,
			};
		if (g.mode == "vs")
		{
			const rows = g.all
				.slice()
				.sort((a, b) => (a.gone ? 1 : 0) - (b.gone ? 1 : 0) || total(b) - total(a))
				.map(
					(f) =>
						`<div><b>${total(f)}</b>${esc(f.name)}${f.gone ? ` (${f.gone})` : ""}<br><small>${f.tiles} tiles · ${f.pts} food and survival</small></div>`,
				)
				.join("");
			const earned = award(g);
			menu(
				winner ? `${esc(winner.name)} wins!` : "Nobody wins",
				`<p>${esc(why)}</p><div class="stats">${rows}</div><p class="bought">${earned}</p>`,
			);
			hud();
			return;
		}
		const nb = g.score > best;
		if (nb)
		{
			best = g.score;
			try
			{
				localStorage.setItem("frogs-best", best);
			}
			catch (e)
			{
			}
		}
		const earned = award(g);
		menu(
			"The pond goes quiet",
			`<p>${why}</p><p class="bought">${earned}</p>
    <div class="stats"><div><b>${g.score}</b>score${nb ? " (new best!)" : ""}</div><div><b>${g.terr}</b>tiles owned</div>
    <div><b>${g.day}</b>day${g.day > 1 ? "s" : ""}</div><div><b>${g.stats.kills}</b>lair${g.stats.kills == 1 ? "" : "s"} conquered</div></div>`,
		);
		hud();
	}
	function start()
	{
		if (NET.role == "client") return;
		{
			const L = NET.role == "host" ? [names[myHi()]] : names.filter((n, i) => cfg[i] == "human");
			if (!L.every(unlocked))
			{
				needPw(L).then((ok) =>
				{
					if (ok) start();
				});
				return;
			}
		}
		if (NET.role == "host")
		{
			hostStart();
			return;
		}
		NET.cfg = null;
		fixCfg();
		newGame(false);
		$("#ov").hidden = true;
		sfx("day");
		checkReady();
	}

	/* ---------- online: cloud progress + room-code play ---------- */
	class TMap extends Map
	{
		set(k, v)
		{
			this.ver = (this.ver || 0) + 1;
			if (this.d) this.d.set(k, v);
			return super.set(k, v);
		}
		delete(k)
		{
			if (this.d && this.has(k)) this.d.set(k, null);
			return super.delete(k);
		}
		clear()
		{
			if (this.d) for (const k of this.keys()) this.d.set(k, null);
			super.clear();
		}
	}
	const NET =
	{
		role: null,
		code: "",
		id: Math.random().toString(36).slice(2, 10),
		rm: null,
		peers: new Map(),
		slot: -1,
		gid: 0,
		cfg: null,
		o: null,
		slots: {},
		sq: 0,
		mq: -1,
		pend: [],
		snd: [],
		end: null,
		ended: 0,
		msg: "",
		lob: null,
		seen: 0,
		parts: {},
		fparts: null,
		reqT: 0,
		go: null,
	};
	let DB = null,
		ROOM = null,
		cloudReady = false;
	const sent = {},
		wq = {};
	const useCap = (n) =>
		window.claude && typeof claude.use == "function" ? claude.use(n).catch(() => null) : Promise.resolve(null);
	const ckey = (k) =>
		"p" +
		[...new TextEncoder().encode(k)]
			.map((b) => b.toString(16).padStart(2, "0"))
			.join("")
			.slice(0, 120);
	function cloudWrite(k, p)
	{
		if (!DB) return;
		const body =
		{
			k,
			bank: p.bank,
			owned: p.owned.slice(),
			t: p.t || Date.now(),
		};
		if (p.pw)
			body.pw =
			{
				s: p.pw.s,
				h: p.pw.h,
			};
		wq[k] = (wq[k] || Promise.resolve()).then(() => DB.doc("profiles/" + ckey(k)).set(body)).catch(() => {});
	}
	function cloudPush()
	{
		if (!DB || !cloudReady) return;
		const now = Date.now();
		for (const k in profiles)
		{
			if (!k) continue;
			const p = profiles[k],
				j = JSON.stringify([p.bank, p.owned, p.pw || null]);
			if (sent[k] === undefined && !p.bank && p.owned.length < 2 && !p.pw) continue;
			if (sent[k] !== j)
			{
				sent[k] = j;
				p.t = now;
				cloudWrite(k, p);
			}
		}
		for (const k in sent)
			if (!profiles[k])
			{
				sent[k] = JSON.stringify([0, ["common"], null]);
				cloudWrite(
					k,
					{
						bank: 0,
						owned: ["common"],
						t: now,
					},
				);
			}
	}
	function cloudIn(qs)
	{
		let ch = false;
		for (const d of qs.docs || [])
		{
			const c = d.data && d.data();
			if (!c || typeof c.k != "string" || !c.k) continue;
			const k = c.k.slice(0, 40);
			const bank = Math.max(0, Math.floor(+c.bank || 0)),
				owned = Array.isArray(c.owned) ? c.owned.filter((x) => typeof x == "string" && SPECIES[x]) : [];
			if (!owned.includes("common")) owned.unshift("common");
			const pw =
				c.pw && typeof c.pw.s == "string" && typeof c.pw.h == "string"
					?
						{
							s: c.pw.s.slice(0, 40),
							h: c.pw.h.slice(0, 80),
						}
					: null;
			const l = profiles[k],
				t = +c.t || 0;
			if (!l || t > (l.t || 0))
			{
				profiles[k] =
				{
					bank,
					owned,
					t,
				};
				if (pw) profiles[k].pw = pw;
				sent[k] = JSON.stringify([bank, owned, pw]);
				ch = true;
			}
			else if (t == (l.t || 0)) sent[k] = JSON.stringify([l.bank, l.owned, l.pw || null]);
		}
		if (!(qs.metadata && qs.metadata.fromCache))
		{
			cloudReady = true;
			cloudPush();
		}
		if (ch)
		{
			try
			{
				localStorage.setItem("frogs-profiles", JSON.stringify(profiles));
			}
			catch (e)
			{
			}
			document.querySelectorAll(".bk[data-i]").forEach((b) =>
			{
				b.textContent = prof(names[+b.dataset.i]).bank.toLocaleString();
			});
		}
	}
	setTimeout(async () =>
	{
		DB = await useCap("db");
		if (!DB) return;
		try
		{
			DB.collection("profiles").onSnapshot(cloudIn, () => {});
		}
		catch (e)
		{
		}
	}, 0);

	const myHi = () =>
		Math.max(
			0,
			cfg.findIndex((c) => c == "human"),
		);
	function netSend(t, d)
	{
		if (NET.rm)
			NET.rm
				.emit(
					t,
					{
						...d,
						id: NET.id,
					},
				)
				.catch(() => {});
	}
	function netMsg(m)
	{
		NET.msg = m;
		netUI();
	}
	function onlineHTML()
	{
		const me = names[myHi()];
		if (!NET.role)
			return `<p class="lbl">Play online · you play as <b>${esc(me)}</b>, and your frogs and points follow your name to any computer. Type a room code to host or join with it, or host with the box empty for a random code.</p>
    <div class="bankline"><button class="btn sm alt" id="nhost">Host a game</button><input id="ncode" class="nm2" maxlength="10" placeholder="CODE" aria-label="Room code" spellcheck="false" autocomplete="off"><button class="btn sm alt" id="njoin">Join</button></div><p class="lbl" id="nmsg">${esc(NET.msg)}</p>`;
		if (NET.role == "host")
		{
			const pl = [...NET.peers.values()];
			return `<p class="lbl">Online room code: <b class="code">${esc(NET.code)}</b> · friends type it and press Join.</p><ul><li>${esc(me)} (you, host)</li>${pl.map((p) => `<li>${esc(p.name)}</li>`).join("")}</ul>
    <p class="lbl">${""}Any number of friends can join. They take Off slots first, then CPU slots, then get new frogs.</p><div class="bankline"><button class="btn sm alt" id="nleave">Leave room</button></div><p class="lbl" id="nmsg">${esc(NET.msg)}</p>`;
		}
		const L = NET.lob;
		return `<p class="lbl">In room <b class="code">${esc(NET.code)}</b>${L ? ` · ${L.m == "vs" ? "Versus" : "Co-op"}` : ""}</p><ul>${L ? L.pl.map((n) => `<li>${esc(n)}</li>`).join("") : "<li>Looking for the host…</li>"}</ul><div class="bankline"><button class="btn sm alt" id="nleave">Leave room</button></div><p class="lbl" id="nmsg">${esc(NET.msg)}</p>`;
	}
	function goHTML()
	{
		return NET.role == "client"
			? '<button class="btn" id="go" disabled>Waiting for the host to start…</button>'
			: `<button class="btn" id="go">${NET.role == "host" ? "Start online game" : G && G.over ? "Play again" : "Start"} (Enter)</button>`;
	}
	function netUI()
	{
		const o = $("#online");
		if (!o || $("#ov").hidden) return;
		const keep = $("#ncode") ? $("#ncode").value : "";
		o.innerHTML = onlineHTML();
		if ($("#ncode")) $("#ncode").value = keep;
		const g = $("#go");
		if (g)
		{
			const t = document.createElement("div");
			t.innerHTML = goHTML();
			g.replaceWith(t.firstChild);
			$("#go").onclick = start;
		}
	}
	document.addEventListener("click", (ev) =>
	{
		const id = ev.target && ev.target.id;
		if (id == "nhost") netHost();
		else if (id == "njoin") netJoin();
		else if (id == "nleave") netLeave();
	});

	async function netOpen(code, role)
	{
		netMsg("Connecting…");
		if (!ROOM) ROOM = await useCap("room");
		if (!ROOM)
		{
			netMsg("Online play isn't available here. Open the game from its claude.ai link while signed in.");
			return false;
		}
		let rm;
		try
		{
			rm = await ROOM.join("frogs-" + code.toLowerCase());
		}
		catch (e)
		{
			netMsg("Could not open that room. Try again.");
			return false;
		}
		Object.assign(
			NET,
			{
				ht: Date.now(),
				rm,
				role,
				code,
				peers: new Map(),
				lob: null,
				msg: "",
				seen: Date.now(),
				gid: 0,
				ended: 0,
				end: null,
				go: null,
				parts: {},
				fparts: null,
			},
		);
		const on = (t, fn) =>
			rm.on(t, (m) =>
			{
				if (m.sameTab || !m.data || typeof m.data != "object" || m.data.id === NET.id) return;
				try
				{
					fn(m.data);
				}
				catch (e)
				{
					console.warn(e);
				}
			});
		on("chat", chatIn);
		$("#clog").textContent = "";
		chatShow();
		chatAdd("", "You joined room " + code + ". Press / to chat.", "", true);
		if (role == "host")
		{
			on("lob", (d) =>
			{
				if (NET.role != "host" || !(+d.ht < NET.ht || (+d.ht === NET.ht && String(d.id) < NET.id))) return;
				const c = NET.code;
				netLeave(true);
				netMsg(`Someone is already hosting room ${c}. Pick a different code.`);
			});
			on("hi", hostHi);
			on("in", hostIn);
			on("req", hostReq);
			on("bye", (d) =>
			{
				if (NET.peers.delete(d.id)) netUI();
			});
		}
		else
		{
			on("lob", (d) =>
			{
				if (!Array.isArray(d.pl)) return;
				NET.seen = Date.now();
				NET.lob =
				{
					m: d.m == "vs" ? "vs" : "coop",
					pl: d.pl.slice(0, 200).map((n) => String(n).slice(0, 12)),
				};
				netUI();
			});
			on("go", cliGo);
			on("st", cliSt);
			on("md", cliMd);
			on("full", cliFull);
		}
		netUI();
		return true;
	}
	const codeIn = () => (($("#ncode") && $("#ncode").value) || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
	async function netHost()
	{
		if (!unlocked(names[myHi()]) && !(await needPw([names[myHi()]]))) return;
		const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
		let code = codeIn();
		if (code && code.length < 3)
		{
			netMsg("Room codes need 3 to 10 letters or numbers.");
			return;
		}
		if (!code)
			code = Array.from(
				{
					length: 4,
				},
				() => A[rnd(A.length)],
			).join("");
		if (await netOpen(code, "host")) netUI();
	}
	async function netJoin()
	{
		if (!unlocked(names[myHi()]) && !(await needPw([names[myHi()]]))) return;
		const c = codeIn();
		if (c.length < 3)
		{
			netMsg("Type the room code first (3 to 10 letters or numbers).");
			return;
		}
		if (await netOpen(c, "client"))
		{
			NET.slot = -1;
			cliHi();
		}
	}
	function netLeave(quiet)
	{
		if (NET.rm)
		{
			netSend("bye", {});
			const r = NET.rm;
			setTimeout(() => r.leave().catch(() => {}), 100);
		}
		const wasRemote = G && G.remote;
		setTimeout(chatShow, 0);
		Object.assign(
			NET,
			{
				rm: null,
				role: null,
				code: "",
				cfg: null,
				o: null,
				lob: null,
				peers: new Map(),
			},
		);
		if (wasRemote)
		{
			newGame(true);
			menu(...lastMenu);
		}
		if (!quiet) netMsg("");
	}

	/* host */
	function hostHi(d)
	{
		if (typeof d.id != "string") return;
		const n = !NET.peers.has(d.id),
			gs = Math.max(4, Math.min(30, Math.floor(+d.gs || 4)));
		NET.peers.set(
			d.id,
			{
				...(NET.peers.get(d.id) ||
				{
					t0: Date.now(),
				}),
				id: d.id,
				name: (String(d.name || "Frog").trim() || "Frog").slice(0, 12),
				sp: SPECIES[d.sp] ? d.sp : "common",
				gs,
				col: Number.isInteger(d.col) && d.col >= 0 && d.col < 16 ? d.col : null,
				ch:
					d.ch && typeof d.ch == "object"
						?
							{
								w: !!d.ch.w,
								f: !!d.ch.f,
								h: !!d.ch.h,
							}
						: null,
				seen: Date.now(),
			},
		);
		if (n)
		{
			netUI();
			hostLob();
			chatAdd("", NET.peers.get(d.id).name + " joined.", "", true);
		}
	}
	function hostLob()
	{
		netSend(
			"lob",
			{
				ht: NET.ht,
				m: mode,
				pl: [names[myHi()], ...[...NET.peers.values()].map((p) => p.name)],
			},
		);
	}
	function hostIn(d)
	{
		const s = NET.slots[d.id];
		if (s === undefined || !G || !G.net || d.gid !== NET.gid) return;
		if (Array.isArray(d.set))
		{
			const f = G.all.find((f) => f.i == s);
			if (f) runSet(f, d.set[0], d.set[1]);
			return;
		}
		const c = d.cmd;
		if (typeof c == "string" && (DIRS[c] || c == "hop" || c == "tongue" || c == "croak")) press(s, c);
	}
	function hostStart()
	{
		fixCfg();
		const hi = myHi(),
			ec = cfg.map((c, i) => (i == hi ? "human" : c == "ai" ? "ai" : "off")),
			order = [...[0, 1, 2, 3].filter((i) => ec[i] == "off"), ...[0, 1, 2, 3].filter((i) => ec[i] == "ai")],
			o = {},
			slots = {};
		[...NET.peers.values()]
			.sort((a, b) => a.t0 - b.t0)
			.forEach((p) =>
			{
				let s = order.shift();
				if (s === undefined) s = ec.length;
				ec[s] = "human";
				o[s] = p;
				slots[p.id] = s;
			});
		Object.assign(
			NET,
			{
				cfg: ec,
				o,
				slots,
				slot: hi,
				gid: rnd(1e9) + 1,
				sq: 0,
				end: null,
				snd: [],
			},
		);
		newGame(false);
		G.net = true;
		buildPanels();
		hud();
		for (const m of [G.own, G.ov, G.fix, G.sink]) m.d = new Map();
		NET.go =
		{
			gid: NET.gid,
			seed: G.seed,
			mode: G.mode,
			slots,
		};
		netSend("go", NET.go);
		$("#ov").hidden = true;
		sfx("day");
		checkReady();
	}
	function hostReq(d)
	{
		if (!G || !G.net || d.gid !== NET.gid || Date.now() - (NET.reqT || 0) < 800) return;
		NET.reqT = Date.now();
		const E = [];
		[G.own, G.ov, G.fix, G.sink].forEach((m, mi) =>
		{
			for (const [k, v] of m) E.push([mi, k, v]);
		});
		const parts = packE(E),
			fid = rnd(1e9),
			q = NET.sq;
		parts.forEach((e, p) =>
			setTimeout(
				() =>
					netSend(
						"full",
						{
							gid: NET.gid,
							fid,
							q,
							n: parts.length,
							p,
							e,
						},
					),
				p * 70,
			),
		);
	}
	function packE(E)
	{
		const out = [];
		let cur = [],
			len = 0;
		for (const e of E)
		{
			const l = JSON.stringify(e).length + 1;
			if (len + l > 3000 && cur.length)
			{
				out.push(cur);
				cur = [];
				len = 0;
			}
			cur.push(e);
			len += l;
		}
		if (cur.length || !out.length) out.push(cur);
		return out;
	}
	const NOSEND = new Set(["rx", "ry", "lx", "ly", "hd", "vc", "aiT", "dAcc"]),
		GSKIP = new Set([
			"fxb",
			"fxbF",
			"sfb",
			"gc",
			"ov",
			"fix",
			"own",
			"sink",
			"chunks",
			"frogs",
			"all",
			"flies",
			"plants",
			"enemies",
			"cam",
			"zw",
			"autoSplit",
			"split",
			"shake",
			"last",
			"idle",
			"over",
			"remote",
			"net",
			"acts",
			"dust",
			"leaves",
			"tickT",
			"bump",
			"banked",
		]);
	function hostTick()
	{
		const g = G;
		if (!g || !g.net || NET.role != "host") return;
		if (g.over)
		{
			NET.ot = (NET.ot || 0) + 1;
			if (NET.ot > 30) return;
		}
		else NET.ot = 0;
		// map changes
		const E = [];
		[g.own, g.ov, g.fix, g.sink].forEach((m, mi) =>
		{
			if (m.d)
			{
				for (const [k, v] of m.d) E.push([mi, k, v]);
				m.d.clear();
			}
		});
		if (E.length)
			for (const e of packE(E))
				netSend(
					"md",
					{
						gid: NET.gid,
						q: ++NET.sq,
						e,
					},
				);
		// entities (sent less often when lots of frogs are playing, to stay under the message limit)
		NET.stk = (NET.stk || 0) + 1;
		if (NET.stk % Math.max(1, Math.ceil(g.all.length / 6))) return;
		const ref = new Set(g.all),
			near = (o) => g.all.some((f) => Math.abs(o.x - f.x) < 48 && Math.abs(o.y - f.y) < 36);
		const m = {};
		for (const k in g)
			if (!GSKIP.has(k))
			{
				const v = g[k];
				if (typeof v != "function" && !(v instanceof Map) && !(v instanceof Set)) m[k] = v;
			}
		if (!isFinite(m.vsLeft)) m.vsLeft = -1;
		m.acts = {};
		for (const k in g.acts) if (g.acts[k]) m.acts[k] = 1;
		const rep = function (k, v)
		{
			if (NOSEND.has(k) || v instanceof Map || v instanceof Set) return;
			if (v && typeof v == "object" && ref.has(v) && !Array.isArray(this))
				return {
					__f: v.i,
				};
			return v;
		};
		const s = JSON.stringify(
			{
				a: g.all,
				fi: g.frogs.map((f) => f.i),
				e: g.enemies.filter(near),
				fl: g.flies.filter(near),
				pl: g.plants.filter(near),
				m,
				snd: NET.snd.splice(0),
				end: NET.end,
				q: NET.sq,
			},
			rep,
		);
		const n = Math.ceil(s.length / 3000),
			sid = rnd(1e9);
		for (let p = 0; p < n; p++)
			netSend(
				"st",
				{
					gid: NET.gid,
					sid,
					n,
					p,
					c: s.slice(p * 3000, (p + 1) * 3000),
				},
			);
	}

	/* client */
	function cliHi()
	{
		const i = myHi(),
			n = names[i];
		netSend(
			"hi",
			{
				name: n,
				sp: prof(n).owned.includes(spc[i]) ? spc[i] : "common",
				gs: godSz[i],
				col: cols[i],
				ch: cheatOf(n),
			},
		);
	}
	function cliGo(d)
	{
		if (typeof d.gid != "number" || d.gid === NET.gid || !d.slots || typeof d.slots != "object") return;
		NET.seen = Date.now();
		const s = d.slots[NET.id];
		NET.gid = d.gid;
		if (typeof s != "number" || s < 0 || s > 255)
		{
			netMsg("The host started a game, but it was full. Wait for the next one.");
			return;
		}
		Object.assign(
			NET,
			{
				slot: s,
				mq: -1,
				pend: [],
				parts: {},
				fparts: null,
				ended: 0,
				reqT: 0,
			},
		);
		mode = d.mode == "vs" ? "vs" : "coop";
		G = blankG(false);
		G.seed = +d.seed || 1;
		G.mode = mode;
		G.remote = true;
		G.net = true;
		G.busy = true;
		$("#ov").hidden = true;
		sfx("day");
		cliReq();
	}
	function cliReq()
	{
		if (Date.now() - NET.reqT < 1500) return;
		NET.reqT = Date.now();
		NET.fparts = null;
		netSend(
			"req",
			{
				gid: NET.gid,
			},
		);
	}
	function cliSt(d)
	{
		if (d.gid !== NET.gid || !G || !G.remote) return;
		NET.seen = Date.now();
		if (typeof d.c != "string" || !(d.n > 0 && d.n < 40)) return;
		const P =
			NET.parts[d.sid] ||
			(NET.parts[d.sid] =
			{
				n: d.n,
				c: [],
				got: 0,
				t: Date.now(),
			});
		if (P.c[d.p] === undefined)
		{
			P.c[d.p] = d.c;
			P.got++;
		}
		for (const k in NET.parts) if (Date.now() - NET.parts[k].t > 3000) delete NET.parts[k];
		if (P.got < P.n) return;
		delete NET.parts[d.sid];
		let o;
		try
		{
			o = JSON.parse(P.c.join(""));
		}
		catch (e)
		{
			return;
		}
		applySnap(o);
	}
	function mergeArr(old, nw, key)
	{
		const by = new Map(old.map((e, i) => [key(e, i), e]));
		return (Array.isArray(nw) ? nw : [])
			.filter((e) => e && typeof e == "object")
			.map((e, i) =>
			{
				const p = by.get(key(e, i));
				if (p && Math.abs(p.x - e.x) < 4 && Math.abs(p.y - e.y) < 4)
				{
					e.rx = p.rx;
					e.ry = p.ry;
				}
				else
				{
					e.rx = e.x;
					e.ry = e.y;
				}
				return e;
			});
	}
	function applySnap(o)
	{
		const g = G;
		if (!Array.isArray(o.a)) return;
		const old = new Map(g.all.map((f) => [f.i, f])),
			all = [],
			byI = {};
		for (const n of o.a)
		{
			if (!n || typeof n != "object" || typeof n.i != "number" || n.i < 0 || n.i > 255) continue;
			ensureSlot(n.i);
			const f = old.get(n.i) ||
			{
				rx: n.x,
				ry: n.y,
			};
			for (const k of Object.keys(f)) if (!NOSEND.has(k)) delete f[k];
			Object.assign(f, n);
			if (typeof f.name != "string") f.name = "Frog";
			f.name = f.name.slice(0, 12);
			all.push(f);
			byI[f.i] = f;
		}
		const fix = (v, d) =>
		{
			if (!v || typeof v != "object" || d > 5) return v;
			if (typeof v.__f == "number" && Object.keys(v).length == 1) return byI[v.__f] || null;
			for (const k in v) v[k] = fix(v[k], d + 1);
			return v;
		};
		all.forEach((f) =>
		{
			for (const k in f) if (!NOSEND.has(k)) f[k] = fix(f[k], 1);
		});
		const changed =
			all.map((f) => f.i + f.sp + f.name + (f.ai ? 1 : 0)).join() !==
			g.all.map((f) => f.i + f.sp + f.name + (f.ai ? 1 : 0)).join();
		g.all = all;
		g.frogs = (Array.isArray(o.fi) ? o.fi : []).map((i) => byI[i]).filter(Boolean);
		g.enemies = mergeArr(g.enemies, fix(o.e, 0), (e, i) => (e.id !== undefined ? e.id : i));
		g.flies = mergeArr(g.flies, o.fl, (e, i) => i);
		g.plants = o.pl && Array.isArray(o.pl) ? o.pl : [];
		const m = o.m && typeof o.m == "object" ? fix(o.m, 0) : {};
		for (const k in m) if (!GSKIP.has(k) && k != "seed" && k != "mode") g[k] = m[k];
		if (!(g.vsLeft >= 0)) g.vsLeft = Infinity;
		g.events = Array.isArray(g.events)
			? g.events
					.filter((e) => typeof e == "string")
					.slice(0, 6)
					.map((e) => e.slice(0, 200))
			: [];
		g.acts = m.acts && typeof m.acts == "object" ? m.acts : {};
		if (!Array.isArray(g.fx)) g.fx = [];
		if (!Array.isArray(g.strikes)) g.strikes = [];
		if (!g.stats || typeof g.stats != "object")
			g.stats =
			{
				flies: 0,
				kills: 0,
			};
		(Array.isArray(o.snd) ? o.snd : []).slice(0, 8).forEach((k) =>
		{
			if (typeof k == "string") sfx(k);
		});
		if (typeof o.q == "number" && NET.mq >= 0 && o.q > NET.mq + 3) cliReq();
		if (changed) buildPanels();
		hud();
		if (o.end && NET.ended !== NET.gid && !g.over)
		{
			NET.ended = NET.gid;
			end(String(o.end.why || "").slice(0, 120), byI[o.end.w]);
		}
	}
	function applyE(E)
	{
		const ms = [G.own, G.ov, G.fix, G.sink];
		for (const e of E)
		{
			if (!Array.isArray(e) || !ms[e[0]] || typeof e[1] != "string") continue;
			if (e[2] === null) ms[e[0]].delete(e[1]);
			else ms[e[0]].set(e[1], e[2]);
		}
		if (G.mode != "vs")
		{
			let t = 0;
			for (const v of G.own.values()) if (v == "F") t++;
			G.terr = t;
		}
	}
	function cliMd(d)
	{
		if (d.gid !== NET.gid || !G || !G.remote || typeof d.q != "number" || !Array.isArray(d.e)) return;
		if (NET.mq < 0)
		{
			if (NET.pend.length < 400) NET.pend.push(d);
			return;
		}
		if (d.q <= NET.mq) return;
		if (d.q == NET.mq + 1)
		{
			applyE(d.e);
			NET.mq = d.q;
			drain();
		}
		else
		{
			NET.pend.push(d);
			cliReq();
		}
	}
	function drain()
	{
		NET.pend.sort((a, b) => a.q - b.q);
		let k;
		while ((k = NET.pend.findIndex((p) => p.q == NET.mq + 1)) >= 0)
		{
			applyE(NET.pend[k].e);
			NET.mq++;
			NET.pend.splice(k, 1);
		}
		NET.pend = NET.pend.filter((p) => p.q > NET.mq);
	}
	function cliFull(d)
	{
		if (d.gid !== NET.gid || !G || !G.remote || !Array.isArray(d.e) || !(d.n > 0 && d.n < 500)) return;
		if (!NET.fparts || NET.fparts.fid !== d.fid)
			NET.fparts =
			{
				fid: d.fid,
				n: d.n,
				q: d.q,
				c: [],
				got: 0,
			};
		const F = NET.fparts;
		if (F.c[d.p] === undefined)
		{
			F.c[d.p] = d.e;
			F.got++;
		}
		if (F.got < F.n) return;
		NET.fparts = null;
		[G.own, G.ov, G.fix, G.sink].forEach((m) => m.clear());
		F.c.forEach(applyE);
		NET.mq = F.q;
		drain();
	}
	const CHAT = document.getElementById("chat");
	const SLOTC = ["#3c9a4e", "#e07b28", "#8d63bd", "#c9a300"];
	function chatAdd(name, text, col, sys)
	{
		const l = $("#clog"),
			p = document.createElement("p");
		if (sys)
		{
			p.className = "sys";
			p.textContent = text;
		}
		else
		{
			const b = document.createElement("b");
			b.textContent = name + ":";
			b.style.color = col || "#1d3324";
			p.append(b, document.createTextNode(text));
		}
		l.append(p);
		while (l.children.length > 40) l.firstChild.remove();
		l.scrollTop = l.scrollHeight;
		const c = $("#chat");
		if (!sys && (c.classList.contains("min") || document.activeElement !== $("#chatin")))
			c.classList.add(c.classList.contains("min") ? "unread" : "x");
	}
	const clean = (t) =>
		String(t || "")
			.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "")
			.trim()
			.slice(0, 140);
	let chatT = 0;
	const CMDS =
	{
		water: "wet",
		wet: "wet",
		food: "food",
		points: "pts",
		score: "pts",
	};
	const CHELP = "Commands: /setwater 0-12, /setfood 0-10, /setpoints N, /heal, /tp NAME (hop next to a frog), /help";
	function runSet(f, k, v)
	{
		const g = G;
		if (!g || g.over || g.idle) return "";
		const n = Math.floor(+v);
		if (k == "wet" && isFinite(n))
		{
			f.wet = Math.max(0, Math.min(WMAX, n));
			if (f.wet > 0) f.dried = false;
			f.dAcc = 0;
			fx(f.x, f.y, `Water ${f.wet}`, "#9fd4ff");
			return `Water set to ${f.wet}.`;
		}
		if (k == "food" && isFinite(n))
		{
			f.food = Math.max(0, Math.min(10, n));
			if (f.food > 0)
			{
				f.starved = false;
				f.starve = 0;
			}
			f.ft = FOODT;
			fx(f.x, f.y, `Food ${f.food}`, "#ffc27a");
			return `Food set to ${f.food}.`;
		}
		if (k == "pts" && isFinite(n))
		{
			const v2 = Math.max(0, Math.min(1e7, n));
			if (g.mode == "vs") f.pts = v2 - 2 * f.tiles;
			else g.score = v2;
			return `Points set to ${v2.toLocaleString()}.`;
		}
		if (k == "heal")
		{
			f.ko = 0;
			f.hp = HPM(f);
			f.dried = false;
			f.starved = false;
			f.starve = 0;
			f.lost = false;
			f.wet = Math.max(f.wet, 6);
			f.food = Math.max(f.food, 4);
			fx(f.x, f.y, "Healed!", "#c7ff6b");
			return "Healed.";
		}
		if (k == "tp")
		{
			const sq = (n) => pkey(n).replace(/\s+/g, ""),
				t = g.frogs.find((o) => o !== f && sq(o.name) == sq(v));
			if (!t) return "No frog with that name.";
			const z = SZ(t);
			for (let r = 1; r <= 4; r++)
				for (let y = t.y - r; y < t.y + z + r; y++)
					for (let x = t.x - r; x < t.x + z + r; x++)
						if (
							fitsT(f, x, y) &&
							!g.frogs.some((o) => o !== f && foot(f, x, y).some(([p, q]) => covers(o, p, q)))
						)
						{
							f.x = x;
							f.y = y;
							f.rider = null;
							fx(x, y, "Poof!", "#ffe066");
							return `Hopped next to ${t.name}.`;
						}
			return "No room next to that frog.";
		}
		return "";
	}
	function chatCmd(t)
	{
		const m = t.slice(1).toLowerCase().replace(/\s+/g, " ").trim(),
			me = G && G.all.find((f) => f.i == (G.net ? NET.slot : myHi()));
		if (m == "help" || m == "?") return chatAdd("", CHELP, "", true);
		let k, v;
		let x = m.match(/^set ?([a-z]+) ?(-?\d+)$/);
		if (x && CMDS[x[1]])
		{
			k = CMDS[x[1]];
			v = x[2];
		}
		else if (m == "heal")
		{
			k = "heal";
		}
		else if ((x = m.match(/^tp (.+)$/)))
		{
			k = "tp";
			v = x[1];
		}
		else return chatAdd("", "Unknown command.", "", true);
		if (!G || G.idle || G.over || !me) return chatAdd("", "Commands work during a game.", "", true);
		if (G.remote)
		{
			netSend(
				"in",
				{
					gid: NET.gid,
					set: [k, v],
				},
			);
			chatAdd(
				"",
				{
					wet: `Water set to ${v}.`,
					food: `Food set to ${v}.`,
					pts: `Points set to ${v}.`,
					heal: "Healed.",
					tp: `Hopping next to ${v}.`,
				}[k],
				"",
				true,
			);
			return;
		}
		const r = runSet(me, k, v);
		hud();
		chatAdd("", r || "That did not work.", "", true);
	}
	$("#cform").addEventListener("submit", (ev) =>
	{
		ev.preventDefault();
		const t = clean($("#chatin").value);
		if (!t || !NET.rm) return;
		if (t[0] == "/")
		{
			chatCmd(t);
			$("#chatin").value = "";
			return;
		}
		const now = Date.now();
		if (now - chatT < 700) return;
		chatT = now;
		const n = names[myHi()];
		netSend(
			"chat",
			{
				n,
				t,
				c: cols[myHi()],
			},
		);
		chatAdd(n, t, COLORS[cols[myHi()]][2]);
		$("#chatin").value = "";
	});
	$("#cmin").onclick = () =>
	{
		const c = $("#chat");
		c.classList.toggle("min");
		c.classList.remove("unread");
	};
	function chatIn(d)
	{
		const t = clean(d.t);
		if (!t) return;
		chatAdd((clean(d.n) || "Frog").slice(0, 12), t, (COLORS[d.c] || [])[2] || "#1d3324");
		sfx("lock");
	}
	function chatShow()
	{
		const c = CHAT;
		c.hidden = !NET.rm;
		if (NET.rm) c.querySelector("#croom").textContent = "room " + NET.code;
		placeChat();
	}
	function placeChat()
	{
		const c = CHAT,
			d = document.getElementById("chatdock"),
			ov = document.getElementById("ov");
		if (ov && !ov.hidden && d && !c.hidden)
		{
			if (c.parentNode !== d) d.append(c);
			c.classList.add("dock");
		}
		else
		{
			if (c.parentNode !== document.body) document.body.append(c);
			c.classList.remove("dock");
		}
	}
	{
		const mo = new MutationObserver(() => placeChat());
		mo.observe(
			document.getElementById("ov"),
			{
				attributes: true,
				attributeFilter: ["hidden"],
			},
		);
		mo.observe(
			document.getElementById("ovc"),
			{
				childList: true,
			},
		);
	}
	function input(slot, cmd)
	{
		if (G && G.remote)
		{
			if (!G.over)
				netSend(
					"in",
					{
						gid: NET.gid,
						cmd,
					},
				);
			return;
		}
		press(slot, cmd);
	}

	setInterval(() =>
	{
		if (!NET.rm) return;
		const now = Date.now();
		if (NET.role == "host")
		{
			for (const [k, p] of NET.peers)
				if (now - p.seen > 9000)
				{
					NET.peers.delete(k);
					netUI();
				}
			if (!NET.t2 || now - NET.t2 > 1500)
			{
				NET.t2 = now;
				hostLob();
				if (NET.go && G && G.net) netSend("go", NET.go);
			}
			hostTick();
		}
		else
		{
			if (!NET.t2 || now - NET.t2 > 1500)
			{
				NET.t2 = now;
				cliHi();
			}
			if (now - NET.seen > 12000)
			{
				NET.seen = now;
				if (G && G.remote && !G.over)
				{
					NET.ended = NET.gid;
					end("Lost touch with the host.");
				}
				netMsg("No answer from the host. Check the code, or ask them to host again.");
			}
		}
	}, 200);

	/* ---------- input ---------- */
	function press(slot, cmd)
	{
		const g = G;
		if (!g || g.idle || g.over) return;
		const f = g.frogs.find((f) => f.i == slot);
		if (!f || f.ai || out(f)) return;
		const mkAct = () =>
			cmd == "croak"
				?
					{
						type: "croak",
					}
				: g.tm[slot] == "tongue"
					?
						{
							type: "tongue",
							dir: cmd,
						}
					:
						{
							type: "hop",
							dir: cmd,
							far: g.tm[slot] == "hop",
						};
		if (cmd == "tongue" || cmd == "hop")
		{
			g.tm[slot] = g.tm[slot] == cmd ? null : cmd;
			hud();
			return;
		}
		if (g.mode == "vs")
		{
			const a = mkAct();
			batched(f, () => actNow(f, a));
			g.tm[slot] = null;
			return;
		}
		const now = performance.now();
		if (g.busy || f.cd > now) return;
		f.cd = now + (f.quick ? 150 : 300);
		g.acts =
		{
			[slot]: mkAct(),
		};
		g.tm[slot] = null;
		batched(f, () => resolve("act"));
	}
	function checkReady()
	{
		const g = G;
		if (!g || g.idle || g.over || g.busy || g.mode == "vs" || g.mode == "coop") return;
		const humans = g.frogs.filter((f) => !f.ai && !out(f));
		if (!humans.every((f) => g.acts[f.i])) return;
		g.busy = true;
		hud();
		setTimeout(
			() =>
			{
				if (g !== G || g.over) return;
				for (const f of g.frogs) if (f.ai && !out(f)) g.acts[f.i] = aiAct(f);
				resolve();
			},
			humans.length ? 200 : 450,
		);
	}
	function openCheat()
	{
		$("#cheat").hidden = false;
		const hi = cfg.findIndex((c) => c == "human");
		$("#cwho").innerHTML = names
			.map((n, i) => `<option value="${i}" ${i == (hi < 0 ? 0 : hi) ? "selected" : ""}>${esc(n)}</option>`)
			.join("");
		$("#code").value = "";
		$("#cmsg").textContent = "";
		cheatOn = false;
		$("#godbox").hidden = true;
		$("#god").value = "";
		setTimeout(() => $("#code").focus(), 0);
	}
	function closeCheat()
	{
		$("#cheat").hidden = true;
		if (!$("#ov").hidden && $("#ovc .slots")) menu(...lastMenu);
	}
	$("#cclose").onclick = closeCheat;
	function saveCheats()
	{
		try
		{
			localStorage.setItem("frogs-cheats", JSON.stringify(cheats));
			localStorage.removeItem("frogs-god");
		}
		catch (e)
		{
		}
		if (G && !G.remote)
		{
			G.all.forEach((f) =>
			{
				if (G.net && NET.o && NET.o[f.i]) return;
				const c = cheatOf(f.name);
				f.god = !!c;
				f.pw = !!(c && c.w);
				f.pf = !!(c && c.f);
				f.ph = !!(c && c.h);
			});
			buildPanels();
			hud();
		}
		renderCL();
	}
	function renderCL()
	{
		const L = $("#clist");
		L.innerHTML =
			Object.entries(cheats)
				.map(
					([k, c]) =>
						`<div class="crow" data-k="${esc(k)}"><b>${esc(c.n)}</b>${[
							["w", "Water"],
							["f", "Food"],
							["h", "Health"],
						]
							.map(
								([p, l]) =>
									`<label><input type="checkbox" data-p="${p}" ${c[p] ? "checked" : ""}> ${l}</label>`,
							)
							.join(
								"",
							)}<button type="button" class="crm" aria-label="Remove ${esc(c.n)}">✕</button></div>`,
				)
				.join("") || '<p class="lbl">No names yet. Add one below.</p>';
	}
	function addCheat()
	{
		const n = $("#god").value.trim().slice(0, 12);
		if (!n) return;
		const k = pkey(n);
		if (!cheats[k])
			cheats[k] =
			{
				n,
				w: true,
				f: true,
				h: true,
			};
		$("#god").value = "";
		saveCheats();
		$("#cmsg").textContent = `${n} has unlimited powers.`;
	}
	$("#cadd").onclick = addCheat;
	$("#cpwc").onclick = () =>
	{
		const n = names[+$("#cwho").value],
			P = prof(n);
		delete P.pw;
		delete PWU[pkey(n)];
		saveShop();
		$("#cmsg").textContent = `${n} has no password now. They can make a new one next time they play.`;
	};
	$("#clist").addEventListener("change", (ev) =>
	{
		const b = ev.target.closest("[data-p]"),
			r = ev.target.closest(".crow");
		if (!b || !r || !cheats[r.dataset.k]) return;
		cheats[r.dataset.k][b.dataset.p] = b.checked;
		saveCheats();
	});
	$("#clist").addEventListener("click", (ev) =>
	{
		const b = ev.target.closest(".crm"),
			r = ev.target.closest(".crow");
		if (!b || !r) return;
		delete cheats[r.dataset.k];
		saveCheats();
	});
	$("#code").addEventListener("keydown", async (ev) =>
	{
		// The hash takes a moment, so the M lands in the box first; clearing the box below removes it.
		if ((ev.key == "m" || ev.key == "M") && (await isCheat($("#code").value, GOD_FROG_HASH)))
		{
			{
				const P = prof(names[+$("#cwho").value]);
				if (!P.owned.includes("god")) P.owned.push("god");
			}
			saveShop();
			$("#code").value = "";
			$("#cmsg").textContent = "A special treat is waiting.";
			sfx("win");
		}
	});
	$("#cheatf").addEventListener("submit", async (ev) =>
	{
		ev.preventDefault();
		const c = $("#code").value.trim();
		if (await isCheat(c, ALL_FROGS_HASH))
		{
			const P = prof(names[+$("#cwho").value]);
			P.owned = Object.keys(SPECIES).filter((k) => !SPECIES[k].hidden || P.owned.includes(k));
			saveShop();
			cheatOn = true;
			$("#cmsg").textContent = `Yum! ${names[+$("#cwho").value]} has every frog.`;
			$("#godbox").hidden = false;
			renderCL();
			sfx("win");
			$("#code").value = "";
		}
		else if (c)
		{
			$("#cmsg").textContent = "Nope, that is not it.";
			sfx("ko");
		}
		if (cheatOn)
		{
			addCheat();
			if (!c) $("#cmsg").textContent = "Saved.";
		}
	});
	document.addEventListener("keydown", (ev) =>
	{
		if (!$("#pwbox").hidden)
		{
			if (ev.key == "Escape") pwDone(false);
			return;
		}
		if (ev.target && ev.target.id == "chatin")
		{
			if (ev.key == "Escape") ev.target.blur();
			return;
		}
		if (ev.key == "/" && NET.rm && ev.target.tagName != "INPUT")
		{
			ev.preventDefault();
			$("#chat").classList.remove("min", "unread");
			$("#chatin").focus();
			return;
		}
		if (!$("#cheat").hidden)
		{
			if (ev.key == "Escape") closeCheat();
			return;
		}
		if (
			(ev.key == "p" || ev.key == "P") &&
			!ev.metaKey &&
			!ev.ctrlKey &&
			!ev.altKey &&
			ev.target.tagName != "INPUT" &&
			ev.target.tagName != "SELECT" &&
			(!$("#ov").hidden || cfg[2] != "human" || !G || G.idle || G.over)
		)
		{
			ev.preventDefault();
			openCheat();
			return;
		}
		if (!$("#ov").hidden)
		{
			if (ev.target.id == "ncode" && ev.key == "Enter")
			{
				ev.preventDefault();
				netJoin();
				return;
			}
			if (ev.target.tagName == "INPUT" && ev.key != "Enter") return;
			if (ev.key == "Enter" || ev.key == " ")
			{
				if (ev.target.closest && ev.target.closest("button")) return;
				ev.preventDefault();
				start();
			}
			return;
		}
		if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
		const k = ev.key.length == 1 ? ev.key.toLowerCase() : ev.key;
		if (G && G.net && !G.idle)
		{
			for (let i = 0; i < SLOTS.length; i++)
			{
				const c = SLOTS[i].keys[ev.code == "ShiftRight" ? "ShiftRight" : k];
				if (c)
				{
					ev.preventDefault();
					input(NET.slot, c);
					return;
				}
			}
			return;
		}
		for (let i = 0; i < SLOTS.length; i++)
		{
			const c = SLOTS[i].keys[ev.code == "ShiftRight" ? "ShiftRight" : k];
			if (c && cfg[i] == "human")
			{
				ev.preventDefault();
				press(i, c);
				return;
			}
		}
	});
	$("#play").addEventListener("click", (ev) =>
	{
		const b = ev.target.closest(".pad button");
		if (b) input(+b.closest(".pad").dataset.p, b.dataset.c);
	});
	$("#restart").onclick = () =>
	{
		if (G && !G.over && !G.idle)
		{
			award(G);
			G.over = true;
			G.busy = true;
			if (G.net && NET.role == "host")
				NET.end =
				{
					why: "The host started over.",
					w: -1,
				};
		}
		menu("New game", "<p>Choose who is playing this time.</p>");
	};
	$("#mute").onclick = () =>
	{
		muted = !muted;
		$("#mute").textContent = muted ? "Sound off" : "Sound on";
		$("#mute").setAttribute("aria-pressed", muted);
	};

	/* ---------- HUD ---------- */
	const TOD = (ph) => (ph >= NIGHT ? "Night" : ph >= 4 ? "Evening" : ph >= 2 ? "Midday" : "Morning");
	function panelHTML(f)
	{
		const S = SLOTS[f.i],
			j = f.i;
		return `<section class="pan" id="pan${j}" style="--c:${f.body}">
    <h2><span class="dot"></span>${f.ai ? `<span class="ai">${esc(f.name)}</span>` : esc(f.name)}</h2><p class="lbl sp">${SPECIES[f.sp].name}${f.ai ? "" : ` · bank ${prof(f.name).bank.toLocaleString()}`}</p>
    <p class="lbl">Food <span id="ft${j}"></span></p><div class="food" id="food${j}"></div>
    <p class="lbl">Moisture</p><div class="food wet" id="wet${j}"></div>${G.mode == "vs" ? "" : `<p class="lbl">Health</p><div class="food hpb" id="hp${j}"></div>`}
    <p class="pts" id="pt${j}"></p><p class="warn" id="wn${j}"></p><p class="st" id="st${j}"></p>
    ${
		f.ai
			? `<p class="keys">${G.mode == "vs" ? "Grabs land, chases flies and keeps itself wet." : "Explores, fetches water, rescues friends and licks predators on its own."}</p>`
			: G.net && f.i != NET.slot
				? '<p class="keys">Playing on another computer.</p>'
				: `<p class="keys">${G.net ? "You! Use any set of frog keys." : S.hint}</p>
    <div class="pad" data-p="${j}"><span></span><button data-c="up" aria-label="${esc(f.name)} hop up">↑</button><span></span>
      <button data-c="left" aria-label="${esc(f.name)} hop left">←</button><button data-c="down" aria-label="${esc(f.name)} hop down">↓</button><button data-c="right" aria-label="${esc(f.name)} hop right">→</button>
      <div class="wide three"><button class="hp" data-c="hop">Hop</button><button class="tg" data-c="tongue">Lick</button><button data-c="croak">Croak</button></div></div>`
	}
  </section>`;
	}
	function pcol(v)
	{
		const f = G.all.find((f) => "P" + f.i === v);
		return f ? f.body : "#999";
	}
	function buildPanels()
	{
		if (G.net)
		{
			$("#left").innerHTML = G.all
				.filter((f) => f.i == NET.slot)
				.map(panelHTML)
				.join("");
			$("#right").innerHTML = "";
			return;
		}
		$("#left").innerHTML = G.all
			.filter((f) => f.i % 2 == 0)
			.map(panelHTML)
			.join("");
		$("#right").innerHTML = G.all
			.filter((f) => f.i % 2 == 1)
			.map(panelHTML)
			.join("");
	}
	function hudTime()
	{
		const g = G,
			ph = g.turn % DAYLEN;
		let t = `Day ${g.day} · ${SEASONS[g.season]} · ${TOD(ph)}`;
		if (g.mode == "vs")
		{
			const fin = isFinite(g.vsLeft),
				sec = fin ? Math.ceil(g.vsLeft / 1000) : Math.floor(g.played / 1000);
			t += ` · ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")} ${fin ? "left" : "played"}`;
			if (drought(g) > 0) t += " · Drought!";
		}
		$("#when").textContent = t;
	}
	function hud()
	{
		const g = G,
			ph = g.turn % DAYLEN;
		hudTime();
		const sc = g.mode == "vs" ? Math.max(0, ...g.all.map(total)) : g.score;
		$("#score").textContent = sc;
		$("#best").textContent = Math.max(best, g.mode == "vs" ? 0 : g.score);
		$("#terr").textContent = g.terr;
		for (const f of g.all)
		{
			const i = f.i,
				p = $("#pan" + i);
			if (!p) continue;
			if (f.gone)
			{
				p.classList.add("gone");
				$("#st" + i).textContent = `Gone: ${f.gone}`;
				$("#wn" + i).textContent = "";
				continue;
			}
			$("#food" + i).classList.toggle("low", f.food <= 1);
			$("#food" + i).innerHTML = Array.from(
				{
					length: 10,
				},
				(_, k) => `<i class="${k < f.food ? "on" : ""}"></i>`,
			).join("");
			if ($("#hp" + i))
			{
				$("#hp" + i).style.gridTemplateColumns = `repeat(${HPM(f)},1fr)`;
				$("#hp" + i).innerHTML = Array.from(
					{
						length: HPM(f),
					},
					(_, k) => `<i class="${k < (f.hp ?? HPM(f)) ? "on" : ""}"></i>`,
				).join("");
			}
			$("#wet" + i).classList.toggle("low", f.wet <= 3);
			$("#wet" + i).innerHTML = Array.from(
				{
					length: WMAX,
				},
				(_, k) => `<i class="${k < f.wet ? "on" : ""}"></i>`,
			).join("");
			$("#wn" + i).textContent = f.dried
				? "Dried out! Another frog must bring water"
				: f.starved
					? "Starving! Another frog must bring food"
					: f.starve
						? `Starving! ${f.starve} turn${f.starve > 1 ? "s" : ""} to eat`
						: f.wet <= 3
							? "Thirsty: find water"
							: "";
			$("#pt" + i).textContent = g.mode == "vs" ? `${total(f)} points · ${f.tiles} tiles` : "";
			$("#ft" + i).textContent = `· drops in ${f.ft} ${g.mode == "vs" ? "tick" : "turn"}${f.ft > 1 ? "s" : ""}`;
			const st = f.rider
				? "Riding! Step, hop or croak to get off"
				: f.ko
					? `Fainted! Rescue within ${f.ko} turn${f.ko > 1 ? "s" : ""}`
					: f.dried
						? "Stuck until licked with water"
						: f.starved
							? "Stuck until someone shares food"
							: g.idle || g.over
								? "Waiting"
								: g.tm[i]
									? g.tm[i] == "hop"
										? "Hop: pick a direction"
										: "Tongue: pick a direction"
									: f.ai
										? g.mode == "vs"
											? "Racing around"
											: "Exploring"
										: "Go go go!";
			$("#st" + i).textContent = st;
			p.classList.toggle("ready", !!g.acts[i] && !g.busy && !f.ai);
			p.classList.toggle("ko", !!out(f));
			p.classList.toggle("tm", g.tm[i] == "tongue");
			p.classList.toggle("hm", g.tm[i] == "hop");
		}
		$("#clock").innerHTML = Array.from(
			{
				length: DAYLEN,
			},
			(_, k) => `<i class="${k >= NIGHT ? "n" : ""} ${k < ph ? "past" : ""} ${k == ph ? "now" : ""}"></i>`,
		).join("");
		$("#croak").textContent =
			g.mode == "vs"
				? "Croak claims the free tiles around you, any time"
				: g.croakCd
					? `Big Croak recharging: ${g.croakCd} turn${g.croakCd > 1 ? "s" : ""}`
					: g.frogs.length > 1
						? "Big Croak ready: 2+ frogs croak within 2 tiles"
						: "Big Croak ready: croak to use it";
		const ol = $("#log");
		ol.innerHTML = "";
		g.events.forEach((e) =>
		{
			const li = document.createElement("li");
			li.textContent = e;
			ol.appendChild(li);
		});
		drawMini();
	}
	function drawMini()
	{
		const m = mid(),
			cs = ZW > 50 ? 2 : ZW > 30 ? 3 : 4,
			cw = MC.width / cs,
			chh = MC.height / cs,
			x0 = Math.round(m.x - cw / 2),
			y0 = Math.round(m.y - chh / 2);
		MX.clearRect(0, 0, MC.width, MC.height);
		G.own.forEach((v, k) =>
		{
			if (typeof v != "string") return;
			const [x, y] = k.split(",").map(Number);
			if (x < x0 || y < y0 || x >= x0 + cw || y >= y0 + chh) return;
			MX.fillStyle = v == "F" ? OC.F : pcol(v);
			MX.fillRect((x - x0) * cs, (y - y0) * cs, cs, cs);
		});
		MX.strokeStyle = "rgba(0,0,0,.35)";
		MX.lineWidth = 1.5;
		MX.strokeRect((m.x - ZW / 2 - x0) * cs, (m.y - ZH / 2 - y0) * cs, ZW * cs, ZH * cs);
		G.frogs.forEach((f) =>
		{
			MX.fillStyle = f.body;
			MX.beginPath();
			MX.arc((f.x - x0 + 0.5) * cs, (f.y - y0 + 0.5) * cs, 3.5, 0, 7);
			MX.fill();
		});
	}

	/* ---------- drawing ---------- */
	function size()
	{
		const w = $("#stage").clientWidth,
			mh = Math.max(260, innerHeight * 0.72);
		T0 = Math.max(22, Math.floor(Math.min(w / VW, mh / VH)));
		T = (T0 * VW) / ZW;
		dpr = window.devicePixelRatio || 1;
		C.style.width = VW * T0 + "px";
		C.style.height = VH * T0 + "px";
		C.width = fog.width = Math.round(VW * T0 * dpr);
		C.height = fog.height = Math.round(VH * T0 * dpr);
	}
	const ro = new ResizeObserver(size);
	ro.observe($("#stage"));

	function ell(x, y, rx, ry, fill, stroke, lw)
	{
		X.beginPath();
		X.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
		if (fill)
		{
			X.fillStyle = fill;
			X.fill();
		}
		if (stroke)
		{
			X.strokeStyle = stroke;
			X.lineWidth = lw || 2;
			X.stroke();
		}
	}
	const hh = (x, y, k) => Math.floor(h2(x, y, k + 99) * 1e6);
	let OX = 0,
		OY = 0,
		RX = 0,
		RY = 0;
	const SX = (x) => (x - OX) * T + RX,
		SY = (y) => (y - OY) * T + RY;

	function drawTile(x, y, now)
	{
		const t = tile(x, y),
			s = G.season,
			px = SX(x),
			py = SY(y),
			b = base(x, y);
		const waterish = t == "w" || t == "p" || (t == "k" && false);
		X.fillStyle = waterish ? "#5db4dc" : t == "i" ? "#cde9f5" : t == "m" ? "#a27b55" : GRASS[s];
		X.fillRect(px, py, T + 0.5, T + 0.5);
		if (waterish && s == 3 && b != "m")
		{
			X.fillStyle = "#3f9fd0";
			X.fillRect(px, py, T + 0.5, T + 0.5);
			for (let k = 0; k < 2; k++)
			{
				const h = hh(x, y, k + 9),
					ox = px + ((h % 70) / 100) * T + T * 0.15,
					u = (now / 1800 + (h % 100) / 100) % 1;
				X.globalAlpha = (1 - u) * 0.5;
				ell(ox, py + T * (0.8 - u * 0.7), T * 0.08 * (1 + u), T * 0.06 * (1 + u), "#fff");
				X.globalAlpha = 1;
			}
		}
		if (waterish)
		{
			X.strokeStyle = "rgba(255,255,255,.35)";
			X.lineWidth = 1.5;
			for (let k = 0; k < 2; k++)
			{
				const h = hh(x, y, k),
					ox = ((h % 100) / 100) * T * 0.6 + T * 0.15,
					oy = (((h >> 8) % 100) / 100) * T * 0.7 + T * 0.15,
					w = Math.sin(now / 700 + h) * 2;
				X.beginPath();
				X.arc(px + ox, py + oy + w, T * 0.1, Math.PI * 1.1, Math.PI * 1.9);
				X.stroke();
			}
		}
		else if (t == "i")
		{
			X.strokeStyle = "rgba(255,255,255,.9)";
			X.lineWidth = 2;
			X.beginPath();
			X.moveTo(px + T * 0.2, py + T * 0.7);
			X.lineTo(px + T * 0.45, py + T * 0.45);
			X.moveTo(px + T * 0.55, py + T * 0.35);
			X.lineTo(px + T * 0.68, py + T * 0.22);
			X.stroke();
			if (b == "p") ell(px + T / 2, py + T / 2, T * 0.3, T * 0.3, null, "rgba(80,150,90,.35)", 3);
		}
		else if (t == "m")
		{
			for (let k = 0; k < 3; k++)
			{
				const h = hh(x, y, k);
				ell(
					px + ((h % 80) / 100) * T + T * 0.1,
					py + (((h >> 7) % 80) / 100) * T + T * 0.1,
					T * 0.06,
					T * 0.04,
					"#86623f",
				);
			}
		}
		else
		{
			X.strokeStyle = TUFT[s];
			X.lineWidth = 2;
			X.lineCap = "round";
			for (let k = 0; k < 2; k++)
			{
				const h = hh(x, y, k),
					ox = px + ((h % 70) / 100) * T + T * 0.15,
					oy = py + (((h >> 7) % 70) / 100) * T + T * 0.2;
				X.beginPath();
				X.moveTo(ox - 3, oy);
				X.lineTo(ox - 5, oy - 6);
				X.moveTo(ox, oy);
				X.lineTo(ox, oy - 8);
				X.moveTo(ox + 3, oy);
				X.lineTo(ox + 5, oy - 6);
				X.stroke();
			}
		}
		if (t == "p")
		{
			const sk = G.sink.get(K(x, y)) || 0,
				j = sk ? Math.sin(now / 60) * 2 : 0,
				col = sk ? (sk == 1 ? "#b5cf72" : "#8fbf5a") : "#4f9e45";
			if (sk)
			{
				X.strokeStyle = "rgba(255,255,255,.6)";
				X.lineWidth = 1.5;
				X.beginPath();
				X.arc(px + T / 2, py + T / 2, T * 0.44 + ((now / 40) % 6), 0, 7);
				X.stroke();
			}
			X.beginPath();
			X.moveTo(px + T / 2 + j, py + T / 2);
			X.arc(px + T / 2 + j, py + T / 2, T * 0.38 * (sk == 1 ? 0.8 : 1), -0.3, Math.PI * 2 - 0.75);
			X.closePath();
			X.fillStyle = col;
			X.fill();
			X.strokeStyle = "rgba(30,80,30,.5)";
			X.lineWidth = 1.5;
			X.stroke();
		}
		else if (t == "r")
		{
			X.strokeStyle = s == 3 ? "#9aa98a" : "#4f7f30";
			X.lineWidth = 3;
			X.lineCap = "round";
			for (let k = 0; k < 4; k++)
			{
				const bx = px + T * (0.2 + k * 0.2),
					sw = Math.sin(now / 600 + x + k) * 2;
				X.beginPath();
				X.moveTo(bx, py + T * 0.92);
				X.quadraticCurveTo(bx, py + T * 0.5, bx + sw, py + T * 0.18);
				X.stroke();
				if (k % 2 == 0)
				{
					X.fillStyle = "#7a4b2a";
					X.beginPath();
					X.roundRect(bx + sw - 2.5, py + T * 0.16, 5, T * 0.2, 3);
					X.fill();
				}
			}
		}
		else if (t == "k")
		{
			drawRock(px, py, x, y, s);
		}
		else if (t == "t")
		{
			drawTree(px, py, s);
		}
	}

	function drawTerritory(x0, y0, x1, y1)
	{
		const byId = new Map(G.enemies.map((e) => [e.id, e.type]));
		const col = (v) => (v == null ? null : v == "F" ? OC.F : typeof v == "string" ? pcol(v) : OC[byId.get(v)]);
		for (let y = y0; y <= y1; y++)
			for (let x = x0; x <= x1; x++)
			{
				const v = owner(x, y);
				if (v == null) continue;
				const px = SX(x),
					py = SY(y);
				if (typeof v == "number")
				{
					X.fillStyle = "rgba(226,59,70,.13)";
					X.fillRect(px, py, T, T);
					X.strokeStyle = "#d9343f";
					X.lineWidth = Math.max(2, T * 0.07);
					X.setLineDash([T * 0.22, T * 0.14]);
					X.beginPath();
					if (owner(x, y - 1) !== v)
					{
						X.moveTo(px, py + 1);
						X.lineTo(px + T, py + 1);
					}
					if (owner(x, y + 1) !== v)
					{
						X.moveTo(px, py + T - 1);
						X.lineTo(px + T, py + T - 1);
					}
					if (owner(x - 1, y) !== v)
					{
						X.moveTo(px + 1, py);
						X.lineTo(px + 1, py + T);
					}
					if (owner(x + 1, y) !== v)
					{
						X.moveTo(px + T - 1, py);
						X.lineTo(px + T - 1, py + T);
					}
					X.stroke();
					X.setLineDash([]);
					continue;
				}
				const c = col(v);
				X.globalAlpha = v == "F" ? 0.2 : 0.3;
				X.fillStyle = c;
				X.fillRect(px, py, T, T);
				X.globalAlpha = 1;
				X.strokeStyle = c;
				X.lineWidth = 3;
				X.setLineDash([]);
				X.beginPath();
				if (owner(x, y - 1) !== v)
				{
					X.moveTo(px, py + 1.5);
					X.lineTo(px + T, py + 1.5);
				}
				if (owner(x, y + 1) !== v)
				{
					X.moveTo(px, py + T - 1.5);
					X.lineTo(px + T, py + T - 1.5);
				}
				if (owner(x - 1, y) !== v)
				{
					X.moveTo(px + 1.5, py);
					X.lineTo(px + 1.5, py + T);
				}
				if (owner(x + 1, y) !== v)
				{
					X.moveTo(px + T - 1.5, py);
					X.lineTo(px + T - 1.5, py + T);
				}
				X.stroke();
				X.setLineDash([]);
			}
	}

	function rockPath(cx, cy, rx, ry, x, y, k)
	{
		X.beginPath();
		const n = 9;
		for (let i = 0; i < n; i++)
		{
			const a = (Math.PI * 2 * i) / n - Math.PI / 2,
				j = 0.78 + ((hh(x, y, k + i) % 100) / 100) * 0.32,
				flat = Math.sin(a) > 0.35 ? 0.72 : 1;
			const px = cx + Math.cos(a) * rx * j,
				py = cy + Math.sin(a) * ry * j * flat;
			i ? X.lineTo(px, py) : X.moveTo(px, py);
		}
		X.closePath();
	}
	function drawRock(px, py, x, y, s)
	{
		const big = hh(x, y, 31) % 3 != 0,
			cx = px + T * 0.5,
			cy = py + T * 0.56,
			rx = T * (big ? 0.42 : 0.34),
			ry = T * (big ? 0.36 : 0.3);
		ell(cx, py + T * 0.84, rx * 0.95, T * 0.08, "rgba(0,0,0,.22)");
		rockPath(cx, cy, rx, ry, x, y, 40);
		X.fillStyle = "#7b8287";
		X.fill();
		X.strokeStyle = "#4f5559";
		X.lineWidth = Math.max(1.5, T * 0.04);
		X.lineJoin = "round";
		X.stroke();
		X.save();
		rockPath(cx, cy, rx, ry, x, y, 40);
		X.clip();
		rockPath(cx - rx * 0.18, cy - ry * 0.22, rx * 0.78, ry * 0.62, x, y, 40);
		X.fillStyle = "#9ca4a9";
		X.fill();
		rockPath(cx - rx * 0.32, cy - ry * 0.42, rx * 0.36, ry * 0.26, x, y, 52);
		X.fillStyle = "#c3cacd";
		X.fill();
		X.fillStyle = "rgba(40,45,50,.25)";
		X.beginPath();
		X.ellipse(cx + rx * 0.35, cy + ry * 0.5, rx * 0.7, ry * 0.45, 0, 0, 7);
		X.fill();
		X.strokeStyle = "#4f5559";
		X.lineWidth = Math.max(1, T * 0.025);
		X.beginPath();
		const h = hh(x, y, 60);
		X.moveTo(cx - rx * 0.1 + ((h % 10) / 10) * rx * 0.2, cy - ry * 0.7);
		X.lineTo(cx + rx * 0.05, cy - ry * 0.15);
		X.lineTo(cx - rx * 0.12, cy + ry * 0.25);
		X.moveTo(cx + rx * 0.05, cy - ry * 0.15);
		X.lineTo(cx + rx * 0.38, cy + ry * 0.05);
		X.stroke();
		if (s == 3)
		{
			X.fillStyle = "#f4f8fb";
			X.beginPath();
			X.ellipse(cx - rx * 0.1, cy - ry * 0.62, rx * 0.62, ry * 0.3, 0, 0, 7);
			X.fill();
		}
		else if (hh(x, y, 70) % 3 == 0)
		{
			X.fillStyle = s == 2 ? "#a7812f" : "#6f9a3c";
			for (let k = 0; k < 3; k++)
			{
				X.beginPath();
				X.arc(cx - rx * 0.5 + k * rx * 0.18, cy + ry * 0.2 + (k % 2) * ry * 0.12, T * 0.035, 0, 7);
				X.fill();
			}
		}
		X.restore();
		if (!big || hh(x, y, 80) % 2)
		{
			const qx = cx + rx * 0.95,
				qy = cy + ry * 0.55,
				r = T * 0.09;
			rockPath(qx, qy, r, r * 0.8, x, y, 90);
			X.fillStyle = "#868d92";
			X.fill();
			X.strokeStyle = "#4f5559";
			X.lineWidth = 1.2;
			X.stroke();
		}
	}
	function drawTree(px, py, s, ghost)
	{
		if (ghost) X.globalAlpha = 0.55;
		ell(px + T * 0.5, py + T * 0.86, T * 0.3, T * 0.08, "rgba(0,0,0,.18)");
		X.fillStyle = "#7a4f2e";
		X.fillRect(px + T * 0.44, py + T * 0.5, T * 0.12, T * 0.36);
		const c = ["#3f8f3a", "#5e9a33", "#c9772f", "#e8f0f4"][s],
			d = ["#2d6b2a", "#467a25", "#9a5520", "#b9c7cf"][s];
		ell(px + T * 0.5, py + T * 0.38, T * 0.36, T * 0.3, c, d, 2);
		ell(px + T * 0.36, py + T * 0.3, T * 0.16, T * 0.13, d);
		ell(px + T * 0.62, py + T * 0.44, T * 0.14, T * 0.11, d);
		X.globalAlpha = 1;
	}
	function drawCloud(x0, y0, x1, y1, seen, now)
	{
		const hid = [];
		for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!seen(x, y)) hid.push([x, y]);
		X.fillStyle = G.season == 3 ? "#d9e1e6" : "#b9c7b4";
		for (const [x, y] of hid) X.fillRect(SX(x), SY(y), T + 0.5, T + 0.5);
		for (const [x, y] of hid)
			for (let k = 0; k < 3; k++)
			{
				const h = hh(x, y, k + 5),
					cx = SX(x) + ((h % 100) / 100) * T,
					cy = SY(y) + (((h >> 8) % 100) / 100) * T + Math.sin(now / 1500 + h) * 2,
					r = T * (0.26 + ((h >> 4) % 30) / 100);
				ell(cx, cy, r, r * 0.8, "rgba(255,255,255,.32)");
			}
		for (const [x, y] of hid)
		{
			const t = tile(x, y);
			if (t == "k")
			{
				X.globalAlpha = 0.62;
				drawRock(SX(x), SY(y), x, y, G.season);
				X.globalAlpha = 1;
			}
			else if (t == "t") drawTree(SX(x), SY(y), G.season, true);
		}
	}
	function drawLair(e)
	{
		const cx = SX(e.hx + 0.5),
			cy = SY(e.hy + 0.5);
		if (e.type == "pike")
		{
			X.strokeStyle = "rgba(20,50,80,.55)";
			X.lineWidth = 3;
			for (let r = 1; r <= 3; r++)
			{
				X.beginPath();
				X.arc(cx, cy, T * 0.13 * r, r, r + 4.2);
				X.stroke();
			}
		}
		else
		{
			ell(cx, cy + T * 0.12, T * 0.4, T * 0.2, "#7a5432");
			ell(cx, cy + T * 0.08, T * 0.3, T * 0.12, "#5c3d22");
			X.strokeStyle = "#a07446";
			X.lineWidth = 2;
			for (let k = 0; k < 6; k++)
			{
				const a = k * 1.05;
				X.beginPath();
				X.moveTo(cx + Math.cos(a) * T * 0.18, cy + T * 0.12 + Math.sin(a) * T * 0.08);
				X.lineTo(cx + Math.cos(a) * T * 0.42, cy + T * 0.12 + Math.sin(a) * T * 0.18);
				X.stroke();
			}
			if (e.type == "snake")
			{
				ell(cx - T * 0.08, cy + T * 0.06, T * 0.06, T * 0.075, "#f3ecd8");
				ell(cx + T * 0.08, cy + T * 0.06, T * 0.06, T * 0.075, "#f3ecd8");
			}
		}
	}
	function drawHP(e)
	{
		if (e.angry)
		{
			const cx = SX(e.rx + 0.5),
				cy = SY(e.ry + 0.5),
				p = 0.5 + 0.5 * Math.sin(performance.now() / 150);
			X.strokeStyle = `rgba(226,52,63,${0.5 + 0.4 * p})`;
			X.lineWidth = Math.max(2, T * 0.07);
			X.beginPath();
			X.arc(cx, cy, T * (0.5 + 0.06 * p), 0, 7);
			X.stroke();
			X.fillStyle = "#d9343f";
			X.font = `700 ${Math.max(11, Math.round(T * 0.22))}px Fredoka,sans-serif`;
			X.textAlign = "center";
			X.textBaseline = "bottom";
			X.fillText("ANGRY", cx, SY(e.ry) - T * 0.02);
		}
		const cx = SX(e.rx + 0.5),
			y = SY(e.ry) + 2,
			w = T * 0.76,
			h = Math.max(5, T * 0.11);
		X.fillStyle = "rgba(20,20,30,.7)";
		X.beginPath();
		X.roundRect(cx - w / 2 - 2, y - 2, w + 4, h + 4, 4);
		X.fill();
		X.fillStyle = "#ff6b8a";
		X.beginPath();
		X.roundRect(cx - w / 2, y, (w * Math.max(0, e.hp)) / e.max, h, 3);
		X.fill();
		if (e.lvl > 1)
		{
			X.fillStyle = "#fff";
			X.font = `700 ${Math.round(T * 0.2)}px Fredoka,sans-serif`;
			X.textAlign = "left";
			X.textBaseline = "middle";
			X.fillText("Lv" + e.lvl, cx + w / 2 + 4, y + h / 2);
		}
	}
	function zz(cx, cy)
	{
		X.fillStyle = "#fff";
		X.font = `700 ${Math.round(T * 0.22)}px Fredoka,sans-serif`;
		X.textAlign = "center";
		X.textBaseline = "middle";
		X.fillText("z z", cx, cy - T * 0.3);
	}

	function drawFrog(f, now)
	{
		const U = T * SZ(f) * (SZ(f) > 1 ? 0.9 : 1),
			cx = SX(f.rx + SZ(f) / 2),
			cy = SY(f.ry + SZ(f) / 2),
			d = Math.hypot(f.x - f.rx, f.y - f.ry),
			pr = f.hd ? Math.max(0, Math.min(1, 1 - d / f.hd)) : 1,
			arc = f.hd ? Math.sin(pr * Math.PI) : 0,
			lift = -arc * T * (0.22 + 0.13 * Math.min(f.hd || 0, 4)) * (SZ(f) > 1 ? 1.25 : 1);
		const col = f.ko ? "#b0b0b0" : f.dried || f.starved ? "#bba878" : f.body,
			dark = f.ko ? "#6d6d6d" : f.dried || f.starved ? "#7a6a45" : f.dark,
			belly = f.ko ? "#dedede" : f.dried || f.starved ? "#e6dab4" : f.belly;
		if (U < 30)
		{
			const r = Math.max(9, U * 0.55);
			X.beginPath();
			X.arc(cx, cy, r, 0, 7);
			X.fillStyle = "rgba(255,255,255,.55)";
			X.fill();
			X.strokeStyle = f.body;
			X.lineWidth = 3;
			X.stroke();
		}
		ell(cx, cy + U * 0.3, U * 0.26 * (1 - arc * 0.35), U * 0.07 * (1 - arc * 0.35), "rgba(0,0,0,.18)");
		if (f.tg)
		{
			const e = Math.sin(Math.PI * Math.min(1, f.tg.t)) * f.tg.len * T;
			X.strokeStyle = "#e2557a";
			X.lineWidth = U * 0.09;
			X.lineCap = "round";
			X.beginPath();
			X.moveTo(cx, cy + lift);
			X.lineTo(cx + f.tg.dx * e, cy + lift + f.tg.dy * e);
			X.stroke();
			ell(cx + f.tg.dx * e, cy + lift + f.tg.dy * e, U * 0.08, U * 0.08, "#f07a98");
		}
		X.save();
		X.translate(cx, cy + lift);
		X.rotate(ANG[f.face]);
		{
			const st = arc * (SZ(f) > 1 ? 0.14 : 0.2),
				sq = f.hd && pr > 0.9 ? (pr - 0.9) * 1.2 : 0;
			X.scale(1 - st * 0.5 + sq, 1 + st - sq);
		}
		{
			const leg = (x, y, rx, ry, an) =>
			{
				X.save();
				X.translate(x, y);
				X.rotate(an);
				ell(0, 0, rx, ry, dark);
				X.restore();
			};
			for (const sx of [-1, 1])
			{
				leg(sx * U * 0.25, U * 0.18, U * 0.09, U * 0.17, -sx * 0.45);
				leg(sx * U * 0.27, -U * 0.09, U * 0.05, U * 0.1, sx * 0.6);
			}
		}
		if (f.glass) X.globalAlpha = 0.62;
		ell(0, 0, U * 0.27, U * 0.31, col, dark, 2);
		ell(0, U * 0.07, U * 0.15, U * 0.16, belly);
		if (f.sp == "leopard" || f.sp == "dart")
		{
			for (const [a, b] of [
				[-0.12, 0.02],
				[0.1, -0.04],
				[0.02, 0.16],
				[-0.06, -0.12],
				[0.13, 0.12],
			])
				ell(a * U, b * U, U * 0.04, U * 0.035, f.sp == "dart" ? "#1b1b2e" : dark);
		}
		if (f.sp == "chorus")
		{
			X.strokeStyle = dark;
			X.lineWidth = 2;
			X.beginPath();
			X.moveTo(-U * 0.1, -U * 0.12);
			X.lineTo(-U * 0.1, U * 0.2);
			X.moveTo(U * 0.1, -U * 0.12);
			X.lineTo(U * 0.1, U * 0.2);
			X.stroke();
		}
		if (f.sp == "horned")
		{
			X.fillStyle = dark;
			for (const sx of [-1, 1])
			{
				X.beginPath();
				X.moveTo(sx * U * 0.07, -U * 0.29);
				X.lineTo(sx * U * 0.15, -U * 0.43);
				X.lineTo(sx * U * 0.2, -U * 0.27);
				X.fill();
			}
		}
		if (f.sp == "flying")
		{
			X.globalAlpha = (f.glass ? 0.62 : 1) * 0.55;
			X.fillStyle = f.belly;
			for (const sx of [-1, 1])
			{
				X.beginPath();
				X.moveTo(sx * U * 0.2, -U * 0.08);
				X.lineTo(sx * U * 0.42, U * 0.05);
				X.lineTo(sx * U * 0.22, U * 0.2);
				X.fill();
			}
			X.globalAlpha = f.glass ? 0.62 : 1;
		}
		if (f.sp == "god")
		{
			X.fillStyle = "#ffd23f";
			X.strokeStyle = "#a87400";
			X.lineWidth = 2;
			X.beginPath();
			X.moveTo(-U * 0.14, -U * 0.3);
			X.lineTo(-U * 0.14, -U * 0.42);
			X.lineTo(-U * 0.07, -U * 0.35);
			X.lineTo(0, -U * 0.45);
			X.lineTo(U * 0.07, -U * 0.35);
			X.lineTo(U * 0.14, -U * 0.42);
			X.lineTo(U * 0.14, -U * 0.3);
			X.closePath();
			X.fill();
			X.stroke();
		}
		if (f.sp == "rain")
			for (const [a, b] of [
				[-0.12, 0.04],
				[0.11, -0.02],
				[0.03, 0.18],
				[-0.05, -0.1],
				[0.15, 0.15],
				[-0.16, 0.16],
			])
				ell(a * U, b * U, U * 0.025, U * 0.025, "#e8d3a6");
		if (f.sp == "cricket")
		{
			X.fillStyle = dark;
			X.beginPath();
			X.moveTo(-U * 0.1, -U * 0.05);
			X.lineTo(U * 0.1, -U * 0.05);
			X.lineTo(0, U * 0.1);
			X.fill();
		}
		if (f.sp == "mantella")
		{
			X.strokeStyle = "#ffc61a";
			X.lineWidth = 3;
			X.beginPath();
			X.moveTo(0, -U * 0.26);
			X.lineTo(0, U * 0.28);
			X.stroke();
		}
		if (f.sp == "hairy")
		{
			X.strokeStyle = dark;
			X.lineWidth = 1.5;
			X.beginPath();
			for (const sx of [-1, 1])
				for (let k = 0; k < 5; k++)
				{
					const y = -U * 0.05 + k * U * 0.06;
					X.moveTo(sx * U * 0.25, y);
					X.lineTo(sx * U * 0.33, y + U * 0.02);
				}
			X.stroke();
		}
		if (f.sp == "goliath")
			for (const [a, b] of [
				[-0.14, -0.05],
				[0.14, -0.05],
				[-0.17, 0.12],
				[0.17, 0.12],
				[0, 0.24],
				[-0.06, 0.02],
				[0.07, 0.08],
			])
				ell(a * U, b * U, U * 0.045, U * 0.04, dark);
		if (f.sp == "tomato")
		{
			X.fillStyle = "#3f9b3a";
			X.beginPath();
			X.ellipse(0, -U * 0.3, U * 0.09, U * 0.04, 0, 0, 7);
			X.fill();
		}
		if (f.sp == "cane")
			for (const [a, b] of [
				[-0.13, -0.08],
				[0.13, -0.08],
				[-0.18, 0.08],
				[0.18, 0.08],
				[-0.08, 0.2],
				[0.08, 0.2],
				[0, -0.02],
				[-0.2, -0.15],
				[0.2, -0.15],
			])
				ell(a * U, b * U, U * 0.035, U * 0.035, "#8a6a3d");
		if (f.sp == "rocket")
		{
			X.strokeStyle = "#fff";
			X.lineWidth = 2.5;
			X.beginPath();
			for (const sx of [-0.07, 0.07])
			{
				X.moveTo(sx * U, -U * 0.12);
				X.lineTo(sx * U, U * 0.27);
			}
			X.stroke();
		}
		if (f.sp == "burrow")
			for (const [a, b] of [
				[-0.15, 0.1],
				[0.12, 0.14],
				[0.02, 0.24],
				[-0.06, -0.05],
				[0.16, -0.02],
			])
				ell(a * U, b * U, U * 0.03, U * 0.022, "#7a5230");
		if (f.sp == "paradox")
		{
			X.strokeStyle = dark;
			X.lineWidth = 2;
			X.beginPath();
			X.moveTo(-U * 0.18, 0);
			for (let k = 1; k <= 6; k++) X.lineTo(-U * 0.18 + k * U * 0.06, k % 2 ? U * 0.06 : 0);
			X.stroke();
		}
		if (f.sp == "mossy")
			for (const [a, b, r] of [
				[-0.15, -0.02, 0.06],
				[0.13, 0.06, 0.07],
				[-0.05, 0.2, 0.05],
				[0.17, -0.12, 0.045],
				[-0.2, 0.15, 0.05],
			])
				ell(a * U, b * U, r * U, r * U * 0.8, "#6f8f2c");
		if (f.sp == "pacman")
		{
			X.strokeStyle = dark;
			X.lineWidth = 2.5;
			X.beginPath();
			X.arc(0, -U * 0.16, U * 0.17, 0.15 * Math.PI, 0.85 * Math.PI);
			X.stroke();
		}
		if (f.sp == "holder")
			for (const [a, b] of [
				[-0.12, 0.04],
				[0.1, 0.0],
				[0.02, 0.17],
				[-0.15, 0.2],
				[0.15, 0.18],
			])
				ell(a * U, b * U, U * 0.03, U * 0.04, "#6cc0ff");
		if (f.sp == "turtle")
		{
			X.strokeStyle = dark;
			X.lineWidth = 1.5;
			X.beginPath();
			X.arc(0, U * 0.06, U * 0.12, 0, 7);
			for (let k = 0; k < 6; k++)
			{
				const a = (k * Math.PI) / 3;
				X.moveTo(Math.cos(a) * U * 0.12, U * 0.06 + Math.sin(a) * U * 0.12);
				X.lineTo(Math.cos(a) * U * 0.2, U * 0.06 + Math.sin(a) * U * 0.2);
			}
			X.stroke();
		}
		if (f.sp == "straw")
			for (const [a, b] of [
				[-0.12, 0.02],
				[0.11, -0.03],
				[0.03, 0.16],
				[-0.07, -0.12],
				[0.14, 0.13],
				[-0.16, 0.16],
			])
				ell(a * U, b * U, U * 0.035, U * 0.035, "#d81f3a");
		if (f.sp == "fruit")
		{
			ell(U * 0.12, U * 0.12, U * 0.05, U * 0.05, "#e2557a");
			ell(U * 0.2, U * 0.1, U * 0.045, U * 0.045, "#e2557a");
			X.strokeStyle = "#3f9b3a";
			X.lineWidth = 1.5;
			X.beginPath();
			X.moveTo(U * 0.16, U * 0.06);
			X.lineTo(U * 0.17, 0);
			X.stroke();
		}
		if (f.sp == "night")
			for (const [a, b] of [
				[-0.12, 0.03],
				[0.1, -0.02],
				[0.02, 0.17],
				[-0.15, 0.18],
				[0.16, 0.15],
			])
			{
				X.fillStyle = "#fff8c0";
				X.beginPath();
				for (let k = 0; k < 4; k++)
				{
					const an = (k * Math.PI) / 2;
					X.lineTo(a * U + Math.cos(an) * U * 0.035, b * U + Math.sin(an) * U * 0.035);
					X.lineTo(
						a * U + Math.cos(an + Math.PI / 4) * U * 0.012,
						b * U + Math.sin(an + Math.PI / 4) * U * 0.012,
					);
				}
				X.fill();
			}
		if (f.sp == "pumpkin")
			for (const [a, b] of [
				[-0.1, 0.0],
				[0.1, 0.0],
				[0, 0.15],
				[-0.15, 0.15],
				[0.15, 0.15],
			])
				ell(a * U, b * U, U * 0.04, U * 0.04, "#ff9a1f");
		if (f.sp == "purple")
		{
			X.globalAlpha = (f.glass ? 0.62 : 1) * 0.5;
			ell(0, U * 0.02, U * 0.24, U * 0.27, "#7b4bb3");
			X.globalAlpha = f.glass ? 0.62 : 1;
		}
		if (f.sp == "darwin")
		{
			X.fillStyle = dark;
			X.beginPath();
			X.moveTo(0, -U * 0.4);
			X.lineTo(-U * 0.05, -U * 0.28);
			X.lineTo(U * 0.05, -U * 0.28);
			X.fill();
			ell(0, U * 0.08, U * 0.08, U * 0.06, "#ffe0ea");
		}
		if (f.sp == "peeper")
		{
			X.strokeStyle = dark;
			X.lineWidth = 2.5;
			X.beginPath();
			X.moveTo(-U * 0.13, -U * 0.08);
			X.lineTo(U * 0.13, U * 0.18);
			X.moveTo(U * 0.13, -U * 0.08);
			X.lineTo(-U * 0.13, U * 0.18);
			X.stroke();
		}
		if (f.sp == "marsupial")
		{
			X.strokeStyle = dark;
			X.lineWidth = 2;
			X.beginPath();
			X.arc(0, U * 0.12, U * 0.13, 0, Math.PI);
			X.stroke();
			ell(-U * 0.05, U * 0.16, U * 0.03, U * 0.03, "#6cc0ff");
			ell(U * 0.05, U * 0.16, U * 0.03, U * 0.03, "#ffc27a");
		}
		if (f.sp == "hourglass")
		{
			X.fillStyle = dark;
			X.beginPath();
			X.moveTo(-U * 0.1, -U * 0.08);
			X.lineTo(U * 0.1, -U * 0.08);
			X.lineTo(-U * 0.1, U * 0.22);
			X.lineTo(U * 0.1, U * 0.22);
			X.closePath();
			X.fill();
		}
		if (f.sp == "golden")
		{
			X.strokeStyle = "#ffd23f";
			X.lineWidth = 3;
			X.beginPath();
			X.ellipse(0, 0, U * 0.27, U * 0.31, 0, 0, 7);
			X.stroke();
			for (const [a, b] of [
				[-0.1, 0.0],
				[0.1, 0.08],
				[0, 0.2],
			])
				ell(a * U, b * U, U * 0.035, U * 0.035, "#1b1b1b");
		}
		if (f.sp == "tree")
			for (const [a, b] of [
				[-0.31, -0.14],
				[0.31, -0.14],
				[-0.33, 0.3],
				[0.33, 0.3],
			])
				ell(a * U, b * U, U * 0.045, U * 0.045, "#ff9a3c");
		for (const sx of [-1, 1])
		{
			ell(sx * U * 0.13, -U * 0.21, U * 0.095, U * 0.095, "#fff", dark, 2);
			if (f.ko)
			{
				X.strokeStyle = "#333";
				X.lineWidth = 2;
				const ex = sx * U * 0.13,
					ey = -U * 0.21,
					r = U * 0.045;
				X.beginPath();
				X.moveTo(ex - r, ey - r);
				X.lineTo(ex + r, ey + r);
				X.moveTo(ex + r, ey - r);
				X.lineTo(ex - r, ey + r);
				X.stroke();
			}
			else ell(sx * U * 0.13, -U * 0.235, U * 0.045, U * 0.045, f.sp == "redeye" ? "#d62020" : "#1b1b1b");
			ell(sx * U * 0.17, -U * 0.06, U * 0.04, U * 0.03, "rgba(255,120,150,.6)");
		}
		X.globalAlpha = 1;
		X.restore();
	}
	function drawKO(f, now)
	{
		const warn = f.ko
			? null
			: f.dried
				? ["Dried out!", "#e2557a"]
				: f.starved
					? ["Starving!", "#e2557a"]
					: f.starve
						? ["Starving " + f.starve, "#e2557a"]
						: f.wet <= 3
							? ["Thirsty", "#2f83c4"]
							: f.food <= 1
								? ["Hungry", "#c0782a"]
								: null;
		if (warn)
		{
			const cx = SX(f.rx + SZ(f) / 2),
				cy = SY(f.ry + SZ(f) / 2) - T * (SZ(f) > 1 ? 1 : 0.52) + Math.sin(now / 200) * 2;
			X.font = `700 ${Math.max(11, Math.round(T * 0.21))}px Fredoka,sans-serif`;
			const w = X.measureText(warn[0]).width + T * 0.3;
			X.fillStyle = "#fff";
			X.beginPath();
			X.roundRect(cx - w / 2, cy - T * 0.15, w, T * 0.3, T * 0.15);
			X.fill();
			X.strokeStyle = warn[1];
			X.lineWidth = 2;
			X.stroke();
			X.fillStyle = warn[1];
			X.textAlign = "center";
			X.textBaseline = "middle";
			X.fillText(warn[0], cx, cy + 1);
		}
		if (!f.ko) return;
		const cx = SX(f.rx + SZ(f) / 2),
			cy = SY(f.ry + SZ(f) / 2) - T * (SZ(f) > 1 ? 1 : 0.55) + Math.sin(now / 250) * 2;
		ell(cx, cy, T * 0.22, T * 0.2, "#fff", "#e2557a", 3);
		X.fillStyle = "#e2557a";
		X.font = `700 ${Math.round(T * 0.26)}px Fredoka,sans-serif`;
		X.textAlign = "center";
		X.textBaseline = "middle";
		X.fillText(f.ko, cx, cy + 1);
	}
	function drawSnake(s, now, sleep)
	{
		const cx = SX(s.rx + 0.5),
			cy = SY(s.ry + 0.5),
			tm = s.stun || sleep ? 0 : now / 250,
			y = (u) => cy + Math.sin(u * 6 + tm) * T * 0.12;
		X.strokeStyle = "#5a3780";
		X.lineWidth = T * 0.22;
		X.lineCap = "round";
		X.beginPath();
		for (let k = 0; k <= 10; k++)
		{
			const u = k / 10,
				px = cx + (u - 0.5) * T * 0.72;
			k ? X.lineTo(px, y(u)) : X.moveTo(px, y(u));
		}
		X.stroke();
		X.strokeStyle = "#8d63bd";
		X.lineWidth = T * 0.13;
		X.stroke();
		for (let k = 1; k < 5; k++)
		{
			const u = k / 5;
			ell(cx + (u - 0.5) * T * 0.72, y(u), T * 0.025, T * 0.025, "#ffd84a");
		}
		const hx = cx + T * 0.38,
			hy = y(1);
		ell(hx, hy, T * 0.15, T * 0.12, "#5a3780");
		ell(hx + T * 0.03, hy - T * 0.04, T * 0.03, T * 0.03, "#ffd84a");
		if (!s.stun && !sleep)
		{
			X.strokeStyle = "#e2557a";
			X.lineWidth = 2;
			X.beginPath();
			X.moveTo(hx + T * 0.13, hy);
			X.lineTo(hx + T * 0.22, hy);
			X.lineTo(hx + T * 0.26, hy - 3);
			X.moveTo(hx + T * 0.22, hy);
			X.lineTo(hx + T * 0.26, hy + 3);
			X.stroke();
		}
		else zz(cx, cy);
	}
	function drawPike(p, now, sleep)
	{
		const cx = SX(p.rx + 0.5) + (sleep ? 0 : Math.sin(now / 400 + p.x) * 2),
			cy = SY(p.ry + 0.5);
		X.globalAlpha = 0.85;
		X.fillStyle = "#2b4b60";
		X.beginPath();
		X.moveTo(cx - T * 0.3, cy);
		X.lineTo(cx - T * 0.46, cy - T * 0.15);
		X.lineTo(cx - T * 0.46, cy + T * 0.15);
		X.fill();
		ell(cx, cy, T * 0.34, T * 0.14, "#2b4b60");
		ell(cx + T * 0.19, cy - T * 0.03, T * 0.03, T * 0.03, p.stun ? "#fff" : "#ffd84a");
		X.globalAlpha = 1;
		if (p.stun || sleep) zz(cx, cy);
	}
	function drawHeron(e, now, sleep)
	{
		const cx = SX(e.rx + 0.5),
			cy = SY(e.ry + 0.5),
			bob = sleep ? 0 : Math.sin(now / 500) * 1.5;
		X.strokeStyle = "#d9a441";
		X.lineWidth = 2;
		X.beginPath();
		X.moveTo(cx - 3, cy + T * 0.12);
		X.lineTo(cx - 4, cy + T * 0.42);
		X.moveTo(cx + 3, cy + T * 0.12);
		X.lineTo(cx + 4, cy + T * 0.42);
		X.stroke();
		ell(cx, cy + T * 0.05, T * 0.24, T * 0.15, "#b9c8d8", "#6f8297", 2);
		X.strokeStyle = "#b9c8d8";
		X.lineWidth = T * 0.08;
		X.lineCap = "round";
		X.beginPath();
		X.moveTo(cx + T * 0.12, cy);
		X.quadraticCurveTo(cx + T * 0.3, cy - T * 0.15, cx + T * 0.12, cy - T * 0.3 + bob);
		X.stroke();
		ell(cx + T * 0.13, cy - T * 0.33 + bob, T * 0.08, T * 0.07, "#d6e1ec");
		X.fillStyle = "#e8b23a";
		X.beginPath();
		X.moveTo(cx + T * 0.19, cy - T * 0.35 + bob);
		X.lineTo(cx + T * 0.42, cy - T * 0.31 + bob);
		X.lineTo(cx + T * 0.19, cy - T * 0.29 + bob);
		X.fill();
		ell(cx + T * 0.14, cy - T * 0.35 + bob, T * 0.02, T * 0.02, "#222");
		if (e.stun || sleep) zz(cx, cy - T * 0.2);
	}
	function drawPlant(p, now)
	{
		const cx = SX(p.x + 0.5),
			cy = SY(p.y + 0.5),
			g = Math.min(1, (p.age + 1) / RIPE),
			ripe = p.age >= RIPE,
			sw = Math.sin(now / 700 + p.x) * 1.5;
		if (p.kind == "cress")
		{
			for (let k = 0; k < 5; k++)
			{
				const a = k * 1.257 + now / 4000;
				ell(
					cx + Math.cos(a) * T * 0.16 * g,
					cy + Math.sin(a) * T * 0.16 * g,
					T * 0.13 * g,
					T * 0.08 * g,
					"#7fcf5a",
					"#3f8a34",
					1.5,
				);
			}
			if (ripe)
			{
				ell(cx, cy, T * 0.09, T * 0.09, "#ffb3d1", "#d9578a", 1.5);
				ell(cx, cy, T * 0.035, T * 0.035, "#ffe066");
			}
		}
		else
		{
			X.strokeStyle = "#3f7a2a";
			X.lineWidth = 2;
			X.beginPath();
			X.moveTo(cx, cy + T * 0.3);
			X.quadraticCurveTo(cx + sw, cy + T * 0.05, cx, cy - T * 0.12 * g);
			X.stroke();
			ell(cx, cy - T * 0.02, T * 0.26 * g, T * 0.2 * g, "#4f9e3c", "#2f6b24", 1.5);
			ell(cx - T * 0.1 * g, cy - T * 0.1 * g, T * 0.12 * g, T * 0.1 * g, "#63b34c");
			if (ripe)
				for (const [ox, oy] of [
					[-0.1, 0],
					[0.08, -0.06],
					[0.12, 0.08],
					[-0.02, 0.1],
					[0, -0.12],
				])
					ell(cx + ox * T, cy + oy * T, T * 0.055, T * 0.055, "#e23b5a", "#8a1530", 1);
		}
	}
	function drawMosq(fl, now)
	{
		const cx = SX(fl.rx + 0.5) + Math.cos(now / 220 + fl.x * 3) * T * 0.16,
			cy = SY(fl.ry + 0.5) + Math.sin(now / 170 + fl.y * 5) * T * 0.13,
			fw = Math.abs(Math.sin(now / 25)) * T * 0.06;
		X.strokeStyle = "#3a2f2a";
		X.lineWidth = 1;
		X.beginPath();
		for (const s of [-1, 1])
			for (const k of [-1, 0, 1])
			{
				X.moveTo(cx + k * T * 0.03, cy + T * 0.02);
				X.lineTo(cx + k * T * 0.06 + s * T * 0.1, cy + T * 0.1 + Math.abs(k) * T * 0.02);
			}
		X.stroke();
		ell(cx - T * 0.05, cy - T * 0.05, T * 0.07, fw + 1, "rgba(220,235,255,.7)");
		ell(cx + T * 0.05, cy - T * 0.05, T * 0.07, fw + 1, "rgba(220,235,255,.7)");
		ell(cx, cy, T * 0.03, T * 0.08, "#5a4636");
		ell(cx, cy - T * 0.08, T * 0.025, T * 0.025, "#3a2f2a");
		X.strokeStyle = "#3a2f2a";
		X.beginPath();
		X.moveTo(cx, cy - T * 0.1);
		X.lineTo(cx, cy - T * 0.17);
		X.stroke();
	}
	function drawFly(fl, now)
	{
		if (fl.mosq) return drawMosq(fl, now);
		const cx = SX(fl.rx + 0.5) + Math.cos(now / 300 + fl.x * 3) * T * 0.12,
			cy = SY(fl.ry + 0.5) + Math.sin(now / 230 + fl.y * 5) * T * 0.1,
			fw = Math.abs(Math.sin(now / 40)) * T * 0.08;
		if (fl.ff)
		{
			const g = X.createRadialGradient(cx, cy, 0, cx, cy, T * 0.35);
			g.addColorStop(0, "rgba(255,240,120,.9)");
			g.addColorStop(1, "rgba(255,240,120,0)");
			X.fillStyle = g;
			X.beginPath();
			X.arc(cx, cy, T * 0.35, 0, 7);
			X.fill();
		}
		ell(cx - T * 0.06, cy - T * 0.04, T * 0.07, fw + 1, "rgba(255,255,255,.75)");
		ell(cx + T * 0.06, cy - T * 0.04, T * 0.07, fw + 1, "rgba(255,255,255,.75)");
		ell(cx, cy, T * 0.055, T * 0.065, fl.ff ? "#ffe14d" : "#262626");
	}

	let last = 0;
	const wx = Array.from(
		{
			length: 30,
		},
		() => (
		{
			x: Math.random(),
			y: Math.random(),
			s: 0.3 + Math.random() * 0.7,
		}),
	);
	function frame(now)
	{
		const dt = Math.min(50, now - (last || now));
		last = now;
		if (G && G.mode == "vs" && !G.idle && !G.over && !G.remote)
		{
			const s0 = Math.ceil(G.vsLeft / 1000),
				p0 = Math.floor(G.played / 1000);
			G.vsLeft -= dt;
			G.played += dt;
			if (!isFinite(G.vsLeft) && Math.floor(G.played / 1000) != p0) hudTime();
			if (G.vsLeft <= 0)
			{
				G.vsLeft = 0;
				const w = G.frogs.slice().sort((a, b) => total(b) - total(a))[0];
				hud();
				end("Time's up!", w);
			}
			else
			{
				if (Math.ceil(G.vsLeft / 1000) != s0) hudTime();
				G.tickT -= dt;
				if (G.tickT <= 0)
				{
					G.tickT += TICK;
					batched(
						G.frogs.reduce((a, f) => (!a || SZ(f) > SZ(a) ? f : a), null),
						vsTick,
						true,
					);
				}
			}
			if (G && !G.over)
				for (const f of G.frogs)
					if (f.ai)
					{
						f.aiT -= dt;
						if (f.aiT <= 0)
						{
							f.aiT = 950 + Math.random() * 450;
							((a) => a && actNow(f, a))(aiVs(f));
						}
					}
		}
		if (G && G.mode != "vs" && !G.idle && !G.over && !G.remote)
		{
			G.tickT -= dt;
			if (G.tickT <= 0)
			{
				G.tickT += TICK;
				batched(
					G.frogs.reduce((a, f) => (!a || SZ(f) > SZ(a) ? f : a), null),
					() => resolve("tick"),
					true,
				);
			}
			if (G && !G.over)
				for (const f of G.frogs)
					if (f.ai && !out(f))
					{
						f.aiT -= dt;
						if (f.aiT <= 0)
						{
							f.aiT = 800 + Math.random() * 400;
							G.acts =
							{
								[f.i]: aiAct(f),
							};
							resolve("act");
						}
					}
		}
		if (G && C.width && G.all.length)
		{
			// ---- update once per frame ----
			for (const e of [...G.frogs, ...G.flies, ...G.enemies])
			{
				const lim = e.food !== undefined ? 8 : 2.5;
				if (Math.abs(e.x - e.rx) > lim || Math.abs(e.y - e.ry) > lim)
				{
					e.rx = e.x;
					e.ry = e.y;
				}
				e.rx += (e.x - e.rx) * Math.min(1, dt * 0.016);
				e.ry += (e.y - e.ry) * Math.min(1, dt * 0.016);
			}
			G.dust = G.dust || [];
			for (const f of G.frogs)
			{
				if (f.x !== f.lx || f.y !== f.ly)
				{
					if (f.lx !== undefined) f.hd = Math.max(0.3, Math.hypot(f.x - f.rx, f.y - f.ry));
					f.lx = f.x;
					f.ly = f.y;
				}
				if (f.hd && Math.hypot(f.x - f.rx, f.y - f.ry) < 0.05)
				{
					if (SZ(f) > 1 && f.hd > 0.8)
					{
						G.shake = 280;
						G.dust.push(
							{
								x: f.x + SZ(f) / 2,
								y: f.y + SZ(f) - 0.25,
								t: 0,
							},
						);
						sfx("hit");
					}
					f.hd = 0;
				}
				if (f.tg)
				{
					f.tg.t += dt / 320;
					if (f.tg.t >= 1) f.tg = null;
				}
			}
			G.dust = G.dust.filter((q) => (q.t += dt / 550) < 1);
			if (G.leaves) G.leaves = G.leaves.filter((q) => (q.t += dt / 900) < 1);
			G.strikes = G.strikes.filter((q) => (q.t += dt / 500) < 1);
			if (G.ring && (G.ring.t += dt / 700) > 1) G.ring = null;
			G.fx = G.fx.filter((e) => (e.t += dt / 900) <= 1);
			if (G.banner && (G.banner.t += dt / 3200) >= 1) G.banner = null;
			if (G.season >= 2)
				for (const p of wx)
				{
					p.y += dt * 0.00004 * (1 + p.s);
					p.x += Math.sin(now / 900 + p.s * 9) * 0.0006;
					if (p.y > 1) p.y = 0;
					if (p.x > 1) p.x = 0;
					if (p.x < 0) p.x = 1;
				}
			{
				const ph = G.turn % DAYLEN,
					tgt = ph >= NIGHT ? 0.74 : ph == NIGHT - 1 ? 0.3 : 0;
				G.dk += (tgt - G.dk) * Math.min(1, dt * 0.004);
			}
			let sh = 0;
			if (G.shake > 0)
			{
				G.shake -= dt;
				sh = (Math.max(0, G.shake) / 280) * 0.14;
			}
			// ---- views ----
			const W0 = VW * T0,
				H0 = VH * T0;
			X.setTransform(dpr, 0, 0, dpr, 0, 0);
			X.fillStyle = "#b9c7b4";
			X.fillRect(0, 0, W0, H0);
			const VF =
				G.net && G.frogs.some((f) => f.i == NET.slot)
					? G.frogs.filter((f) => f.i == NET.slot)
					: G.frogs.some((f) => !f.ai)
						? G.frogs.filter((f) => !f.ai)
						: G.frogs;
			{
				let a = 1e9,
					b = -1e9,
					c = 1e9,
					d = -1e9;
				for (const f of VF)
				{
					a = Math.min(a, f.x);
					b = Math.max(b, f.x + SZ(f) - 1);
					c = Math.min(c, f.y);
					d = Math.max(d, f.y + SZ(f) - 1);
				}
				const sx = b - a,
					sy = d - c,
					big = Math.max(0, ...VF.map(SZ)) * 1.5;
				let as = !!G.autoSplit;
				if (!as && (sx > 26 + big || sy > 18 + big)) as = true;
				else if (as && sx < 19 + big && sy < 13 + big) as = false;
				if (as !== !!G.autoSplit)
				{
					G.autoSplit = as;
					G.frogs.forEach((f) => (f.vc = null));
				}
				G.split = splitPref || as;
			}
			const split = G.split && VF.length > 1;
			if (!split)
			{
				let m;
				{
					let a = 1e9,
						b = -1e9,
						c = 1e9,
						d = -1e9;
					for (const f of VF)
					{
						a = Math.min(a, f.x);
						b = Math.max(b, f.x + SZ(f) - 1);
						c = Math.min(c, f.y);
						d = Math.max(d, f.y + SZ(f) - 1);
					}
					m =
						a < 1e9
							?
								{
									x: (a + b) / 2,
									y: (c + d) / 2,
								}
							: mid();
				}
				const k = Math.min(1, dt * 0.008);
				G.cam.x += (m.x + 0.5 - G.cam.x) * k;
				G.cam.y += (m.y + 0.5 - G.cam.y) * k;
				if (Math.abs(m.x + 0.5 - G.cam.x) > VW)
					G.cam =
					{
						x: m.x + 0.5,
						y: m.y + 0.5,
					};
				let a = 1e9,
					b = -1e9,
					c = 1e9,
					d = -1e9;
				for (const f of VF.length ? VF : G.all)
				{
					a = Math.min(a, f.rx);
					b = Math.max(b, f.rx + SZ(f) - 1);
					c = Math.min(c, f.ry);
					d = Math.max(d, f.ry + SZ(f) - 1);
				}
				const gz = Math.max(0, ...VF.map((f) => (SZ(f) > 2 ? SZ(f) * 2 : 0))),
					tw = a < 1e9 ? Math.max(VW, b - a + 9 + gz, ((d - c + 7 + gz) * VW) / VH) : VW;
				G.zw = (G.zw || VW) + (tw - (G.zw || VW)) * Math.min(1, dt * 0.005);
				drawView(0, 0, W0, H0, G.cam.x, G.cam.y, G.zw, sh, now, null);
				ZW = G.zw;
				ZH = (ZW * VH) / VW;
			}
			else
			{
				const n = VF.length,
					cols = 2,
					rows = n > 2 ? 2 : 1,
					pw = W0 / cols,
					ph = H0 / rows;
				let mz = VW;
				VF.forEach((f, i) =>
				{
					const cx = f.rx + SZ(f) / 2,
						cy = f.ry + SZ(f) / 2;
					f.vc = f.vc ||
					{
						x: cx,
						y: cy,
					};
					const k = Math.min(1, dt * 0.01);
					f.vc.x += (cx - f.vc.x) * k;
					f.vc.y += (cy - f.vc.y) * k;
					if (Math.abs(cx - f.vc.x) > 20 || Math.abs(cy - f.vc.y) > 20)
						f.vc =
						{
							x: cx,
							y: cy,
						};
					const px = (i % cols) * pw,
						py = Math.floor(i / cols) * ph,
						need = SZ(f.rider || f) * (SZ(f.rider || f) > 2 ? 3 : 1) + 5,
						zw = Math.max(pw / (T0 * 0.78), need, (need * pw) / ph);
					mz = Math.max(mz, zw);
					drawView(px, py, pw, ph, f.vc.x, f.vc.y, zw, sh, now, f);
				});
				if (n == 3)
				{
					X.fillStyle = "rgba(29,51,36,.85)";
					X.fillRect(pw, ph, pw, ph);
					X.fillStyle = "#e4efd9";
					X.font = `700 ${Math.round(T0 * 0.5)}px Fredoka,sans-serif`;
					X.textAlign = "center";
					X.textBaseline = "middle";
					X.fillText("Frogs", pw * 1.5, ph * 1.5);
				}
				X.strokeStyle = "#1d3324";
				X.lineWidth = 4;
				X.beginPath();
				X.moveTo(pw, 0);
				X.lineTo(pw, H0);
				if (rows > 1)
				{
					X.moveTo(0, ph);
					X.lineTo(W0, ph);
				}
				X.stroke();
				ZW = mz;
				ZH = VH;
			}
			RX = 0;
			RY = 0;
			if (G.banner)
			{
				const b = G.banner,
					a = Math.min(1, (1 - b.t) * 4);
				const w = Math.min(W0 - 24, T0 * 11),
					x = (W0 - w) / 2,
					y = 12;
				X.globalAlpha = a;
				X.fillStyle = "rgba(255,253,246,.95)";
				X.beginPath();
				X.roundRect(x, y, w, T0 * 1.15, 16);
				X.fill();
				X.strokeStyle = "#e2557a";
				X.lineWidth = 3;
				X.stroke();
				X.fillStyle = "#e2557a";
				X.textAlign = "center";
				X.textBaseline = "middle";
				X.font = `700 ${Math.round(T0 * 0.36)}px Fredoka,sans-serif`;
				X.fillText(b.text, W0 / 2, y + T0 * 0.4);
				X.fillStyle = "#1d3324";
				X.font = `500 ${Math.round(T0 * 0.24)}px Fredoka,sans-serif`;
				X.fillText(b.sub, W0 / 2, y + T0 * 0.82);
				X.globalAlpha = 1;
			}
		}
		requestAnimationFrame(frame);
	}
	function drawView(px, py, pw, ph, cx, cy, zw, sh, now, who)
	{
		RX = px;
		RY = py;
		T = pw / zw;
		ZW = zw;
		ZH = ph / T;
		OX = cx - ZW / 2;
		OY = cy - ZH / 2;
		if (sh)
		{
			OX += (Math.random() - 0.5) * sh;
			OY += (Math.random() - 0.5) * sh;
		}
		X.save();
		X.beginPath();
		X.rect(px, py, pw, ph);
		X.clip();
		const x0 = Math.floor(OX),
			y0 = Math.floor(OY),
			x1 = x0 + Math.ceil(ZW) + 1,
			y1 = y0 + Math.ceil(ZH) + 1;
		const seen = (x, y) => typeof owner(x, y) == "string" || occFrog(x, y);
		for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (seen(x, y)) drawTile(x, y, now);
		drawCloud(x0, y0, x1, y1, seen, now);
		drawTerritory(x0, y0, x1, y1);
		const winter = G.season == 3,
			night = G.turn % DAYLEN >= NIGHT;
		const vis = (e) =>
			e.x >= x0 - 1 && e.x <= x1 + 1 && e.y >= y0 - 1 && e.y <= y1 + 1 && (seen(e.x, e.y) || e.angry);
		G.enemies.forEach((e) =>
		{
			if (
				seen(e.hx, e.hy) &&
				chebXY(
					{
						x: e.hx,
						y: e.hy,
					},
					x0 + ZW / 2,
					y0 + ZH / 2,
				) < ZW
			)
				drawLair(e);
		});
		for (const e of G.enemies)
			if (e.tel)
			{
				const a = 0.22 + 0.1 * Math.sin(now / 180);
				for (const [x, y] of e.tel)
				{
					X.fillStyle = `rgba(40,30,60,${a})`;
					X.fillRect(SX(x) + 2, SY(y) + 2, T - 4, T - 4);
					X.setLineDash([6, 5]);
					X.strokeStyle = "#e2557a";
					X.lineWidth = 3;
					X.strokeRect(SX(x) + 3, SY(y) + 3, T - 6, T - 6);
					X.setLineDash([]);
				}
			}
		G.enemies.filter(vis).forEach((e) =>
		{
			const sl = winter || (e.type == "heron" && night);
			if (e.type == "pike") drawPike(e, now, sl);
			else if (e.type == "snake") drawSnake(e, now, sl);
			else drawHeron(e, now, sl);
		});
		for (const q of G.dust)
		{
			const a = 1 - q.t;
			for (let k = 0; k < 7; k++)
			{
				const an = (k / 7) * Math.PI * 2,
					r = T * (0.4 + q.t * 1.3);
				X.globalAlpha = Math.max(0, a * 0.7);
				ell(
					SX(q.x) + Math.cos(an) * r,
					SY(q.y) + Math.sin(an) * r * 0.35,
					T * 0.22 * (1 + q.t),
					T * 0.13 * (1 + q.t),
					"#e9dcc0",
				);
			}
			X.globalAlpha = 1;
		}
		[...G.frogs.filter((f) => !f.rider), ...G.frogs.filter((f) => f.rider)].forEach((f) => drawFrog(f, now));
		G.plants.filter(vis).forEach((p) => drawPlant(p, now));
		G.flies.filter(vis).forEach((f) => drawFly(f, now));
		if (G.season >= 2)
			for (const p of wx)
			{
				const ex = px + p.x * pw,
					ey = py + p.y * ph;
				if (G.season == 3) ell(ex, ey, 2.5 * p.s + 1, 2.5 * p.s + 1, "rgba(255,255,255,.9)");
				else ell(ex, ey, 4 * p.s + 2, 2.5 * p.s + 1, p.s > 0.6 ? "#d9772f" : "#e8b23a");
			}
		if (G.season == 2)
		{
			X.fillStyle = "rgba(255,130,30,.09)";
			X.fillRect(px, py, pw, ph);
		}
		if (G.leaves)
			for (const q of G.leaves)
			{
				for (let k = 0; k < 6; k++)
				{
					const a = k * 1.05 + q.t * 3,
						r = T * (0.2 + q.t * 0.9);
					X.globalAlpha = Math.max(0, 1 - q.t);
					ell(
						SX(q.x + 0.5) + Math.cos(a) * r,
						SY(q.y + 0.3) + Math.sin(a) * r * 0.5 + q.t * T * 0.6,
						T * 0.08,
						T * 0.05,
						k % 2 ? "#d9772f" : "#e8b23a",
					);
				}
				X.globalAlpha = 1;
			}
		if (G.dk > 0.01)
		{
			FX.setTransform(dpr, 0, 0, dpr, 0, 0);
			FX.globalCompositeOperation = "source-over";
			FX.clearRect(0, 0, VW * T0, VH * T0);
			FX.fillStyle = `rgba(14,20,52,${G.dk})`;
			FX.fillRect(px, py, pw, ph);
			FX.globalCompositeOperation = "destination-out";
			for (const [x, y, r] of [
				...G.frogs.map((f) => [f.rx + (SZ(f) - 1) / 2, f.ry + (SZ(f) - 1) / 2, 2.8 + (SZ(f) - 1)]),
				...G.flies.filter((f) => f.ff).map((f) => [f.rx, f.ry, 1.2]),
			])
			{
				const ccx = SX(x + 0.5),
					ccy = SY(y + 0.5),
					gr = FX.createRadialGradient(ccx, ccy, 0, ccx, ccy, r * T);
				gr.addColorStop(0, "rgba(0,0,0,1)");
				gr.addColorStop(0.55, "rgba(0,0,0,.85)");
				gr.addColorStop(1, "rgba(0,0,0,0)");
				FX.fillStyle = gr;
				FX.beginPath();
				FX.arc(ccx, ccy, r * T, 0, 7);
				FX.fill();
			}
			X.setTransform(1, 0, 0, 1, 0, 0);
			X.drawImage(fog, 0, 0);
			X.setTransform(dpr, 0, 0, dpr, 0, 0);
		}
		G.enemies.filter(vis).forEach(drawHP);
		for (const q of G.strikes)
			for (const [x, y] of q.tiles)
			{
				X.fillStyle = `rgba(255,255,255,${Math.max(0, 0.7 - q.t * 0.7)})`;
				X.fillRect(SX(x), SY(y), T, T);
			}
		if (G.ring)
		{
			X.strokeStyle = `rgba(${G.ring.col},${Math.max(0, 1 - G.ring.t)})`;
			X.lineWidth = 6;
			X.beginPath();
			X.arc(SX(G.ring.x + 0.5), SY(G.ring.y + 0.5), G.ring.t * 3.5 * T, 0, 7);
			X.stroke();
		}
		G.frogs.forEach((f) => drawKO(f, now));
		X.textAlign = "center";
		X.textBaseline = "middle";
		X.font = `700 ${Math.max(13, Math.round(T * 0.32))}px Fredoka,sans-serif`;
		for (const e of G.fx)
		{
			const a = 1 - e.t,
				x = SX(e.x + 0.5),
				y = SY(e.y + 0.2) - e.t * T * 0.8;
			X.lineWidth = 4;
			X.strokeStyle = `rgba(30,40,30,${a * 0.7})`;
			X.strokeText(e.text, x, y);
			X.globalAlpha = a;
			X.fillStyle = e.col;
			X.fillText(e.text, x, y);
			X.globalAlpha = 1;
		}
		// frog markers: a pin over every frog, and an edge arrow for frogs off this view
		if (G.frogs.length > 1 || G.net)
			for (const f of G.frogs)
			{
				if (f.rider) continue;
				const z = SZ(f),
					fx0 = SX(f.rx + z / 2),
					fy0 = SY(f.ry),
					M = 26,
					inside = fx0 > px + 4 && fx0 < px + pw - 4 && fy0 + z * T > py + 4 && fy0 < py + ph - 4;
				X.font = `700 ${Math.max(12, Math.round(Math.min(T, T0) * 0.28))}px Fredoka,sans-serif`;
				X.textAlign = "center";
				X.textBaseline = "middle";
				if (inside)
				{
					const bob = Math.sin(now / 260 + f.i) * 3,
						y = fy0 - Math.max(10, T * 0.18) + bob,
						r = Math.max(6, Math.min(T, T0) * 0.16);
					X.fillStyle = f.body;
					X.strokeStyle = f.dark;
					X.lineWidth = 2;
					X.beginPath();
					X.moveTo(fx0 - r, y - r * 1.3);
					X.lineTo(fx0 + r, y - r * 1.3);
					X.lineTo(fx0, y);
					X.closePath();
					X.fill();
					X.stroke();
					if (f !== who)
					{
						const t = f.name,
							w = X.measureText(t).width + 10,
							ty = y - r * 1.3 - 10;
						X.fillStyle = "rgba(255,253,246,.85)";
						X.beginPath();
						X.roundRect(fx0 - w / 2, ty - 9, w, 18, 8);
						X.fill();
						X.fillStyle = f.dark;
						X.fillText(t, fx0, ty);
					}
				}
				else
				{
					const cx0 = px + pw / 2,
						cy0 = py + ph / 2,
						dx = fx0 - cx0,
						dy = fy0 + (z * T) / 2 - cy0,
						k = Math.min(
							(pw / 2 - M) / Math.max(1e-6, Math.abs(dx)),
							(ph / 2 - M) / Math.max(1e-6, Math.abs(dy)),
						),
						ax = cx0 + dx * k,
						ay = cy0 + dy * k,
						an = Math.atan2(dy, dx);
					const dist = Math.round(Math.hypot(dx, dy) / T);
					X.save();
					X.translate(ax, ay);
					X.rotate(an);
					X.fillStyle = f.body;
					X.strokeStyle = f.dark;
					X.lineWidth = 2.5;
					X.beginPath();
					X.moveTo(18, 0);
					X.lineTo(-4, -13);
					X.lineTo(-4, 13);
					X.closePath();
					X.fill();
					X.stroke();
					X.restore();
					X.fillStyle = f.body;
					X.strokeStyle = f.dark;
					X.lineWidth = 2;
					X.beginPath();
					X.arc(ax, ay, 9, 0, 7);
					X.fill();
					X.stroke();
					const t = `${f.name} · ${dist}`,
						w = X.measureText(t).width + 12,
						lx = Math.max(px + w / 2 + 4, Math.min(px + pw - w / 2 - 4, ax - Math.cos(an) * 34)),
						ly = Math.max(py + 14, Math.min(py + ph - 14, ay - Math.sin(an) * 26));
					X.fillStyle = "rgba(255,253,246,.92)";
					X.beginPath();
					X.roundRect(lx - w / 2, ly - 10, w, 20, 9);
					X.fill();
					X.fillStyle = f.dark;
					X.fillText(t, lx, ly);
				}
			}
		if (who)
		{
			X.font = `700 ${Math.round(Math.max(14, T0 * 0.34))}px Fredoka,sans-serif`;
			X.textAlign = "left";
			X.textBaseline = "top";
			const t = who.name;
			const w = X.measureText(t).width + 20;
			X.fillStyle = "rgba(255,253,246,.9)";
			X.beginPath();
			X.roundRect(px + 8, py + 8, w, T0 * 0.5, 10);
			X.fill();
			X.fillStyle = who.dark;
			X.fillText(t, px + 18, py + 8 + T0 * 0.08);
		}
		X.restore();
	}

	newGame(true);
	size();
	requestAnimationFrame(frame);
	menu("Frogs", "");
}
