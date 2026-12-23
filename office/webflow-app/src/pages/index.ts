// Serves the game: one self-contained HTML file, copied here by office/build.py.
import game from "../game.html?raw";

export const GET = () =>
  new Response(game, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=300",
    },
  });
