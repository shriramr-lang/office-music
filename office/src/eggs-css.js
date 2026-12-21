document.body.insertAdjacentHTML("beforeend", `<style>${CAL_CSS}${WALL_CSS}${BOARD_CSS}${SNACK_CSS}${WB_CSS}${SHELF_CSS}${SCR_CSS}${ALB_CSS}${CLK_CSS}
/* every popup shares one close button in its top right corner */
.poplayer > [role=dialog] .cx { position: absolute; top: 10px; right: 10px; margin: 0; padding: 0; width: 28px; height: 28px; display: grid; place-items: center; border: 1px solid #3a3a3c; border-radius: 0; background: #fff; color: #2b2b2d; font: 400 18px/1 var(--font-label); cursor: pointer; z-index: 3; box-shadow: 1px 1px 0 #cfd6e2, 2px 2px 0 #cfd6e2, 3px 3px 0 #cfd6e2, 3px 3px 0 1px #3a3a3c; }
.poplayer > [role=dialog] .cx:hover { background: #f3f7fb; }
.poplayer > [role=dialog] .cx:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #cfd6e2, 1px 1px 0 1px #3a3a3c; }
.poplayer > [role=dialog] .cx:focus-visible { outline: 3px solid #5b6ee1; outline-offset: 2px; }
.board > .album .cx { top: 20px; right: 20px; }
.board > .scrpop .cx { top: 20px; right: 20px; }
.poplayer > [role=dialog] :is(.ch, .shh, .sh, .ah) { padding-right: 40px; }
.snack .lt, .wbpop .wh { padding-right: 36px; }
/* nothing on the page is bold */
*, *::before, *::after { font-weight: 400 !important; }
.menu .brand h1, .menu .brand h1 em, .intro .brand h1, .intro .brand h1 em { font-weight: 700 !important; }</style>`);
