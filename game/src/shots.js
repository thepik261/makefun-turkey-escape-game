// Feathered Fugitive — screenshot modes for the maker's own captures.
// One job: read the ?shot= query (title | play | caught | escaped) and put
// the game into exactly that state, so the screenshots are real renders of
// the game's own code, with the demo autopilot driving the play shot.

export function applyShotMode(game, search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || 20261128);
  game.seed = seed;

  if (shot === 'play') {
    game.reset();
    game.state = 'playing';
    game.autopilot = true;
    game.audio.muted = true;
    // Pre-seed a lively mid-run: distance, score, corn eaten, stamina spent.
    game.distance = 412;
    game.score = 486;
    game.stamina = 62;
    game.gap = 13.5;
    game.lives = 3;
    game.world.reset(seed);
    game.world.distance = 412;
    // A fence just ahead, corn overhead, a haystack to hide in.
    game.world.entities.push({ kind: 'fence', x: 520, y: 452, w: 52, h: 58 });
    game.world.entities.push({ kind: 'fence', x: 640, y: 452, w: 52, h: 58 });
    game.world.entities.push({ kind: 'corn', x: 420, y: 322, golden: false });
    game.world.entities.push({ kind: 'corn', x: 470, y: 322, golden: true });
    game.world.entities.push({ kind: 'hay', x: 760, y: 452, w: 92, h: 56 });
    game.world.nextSpawnX = 980;
    game.farmer.throwTimer = 0.9;
  } else if (shot === 'caught') {
    game.reset();
    game.state = 'caught';
    game.distance = 612;
    game.score = 731;
    game.lives = 0;
    game.gap = 0;
    game.endReason = 'The farmer grabbed you by the tail feathers!';
    game.endStats = { score: 731, distance: 612, best: 731, stage: 'THE KITCHEN YARD' };
    game.farmer.x = 150;
    game.farmer.pose = 'chase';
  } else if (shot === 'escaped') {
    game.reset();
    game.state = 'escaped';
    game.distance = 1000;
    game.score = 1284;
    game.lives = 2;
    game.gap = 24;
    game.endReason = '';
    game.endStats = { score: 1284, distance: 1000, best: 1284, stage: 'THE FOREST EDGE' };
    game.world.reset(seed);
    game.world.entities.push({ kind: 'gate', x: 620, y: 452, w: 116, h: 132 });
    game.turkey.x = 520;
    game.farmer.x = -40;
  }
  // shot=title (or nothing) leaves the attract-mode title screen as-is.
}
