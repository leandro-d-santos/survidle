/**
 * "Modo barra": a slim always-on-top window using the Document Picture-in-Picture API
 * (Chrome/Edge desktop). Plain DOM, updated 4x per second from the HUD.
 */
import type { Hud } from './runner.ts';

interface PipApi {
  requestWindow(options?: { width?: number; height?: number }): Promise<Window>;
}

function api(): PipApi | undefined {
  return (window as unknown as { documentPictureInPicture?: PipApi }).documentPictureInPicture;
}

export const pipSupported = (): boolean => api() !== undefined;

const CSS = `
  * { box-sizing: border-box; }
  body { margin: 0; background: #14130f; color: #e8e2d0; font: 600 12px ui-monospace, Menlo, Consolas, monospace; }
  .row { display: flex; gap: 8px; align-items: center; padding: 4px 8px; }
  .stage { color: #e0b24a; flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .squad { display: flex; gap: 3px; padding: 0 8px; }
  .hp { flex: 1; height: 6px; background: #2a1a14; }
  .hp > i { display: block; height: 100%; background: #56c85a; }
  .hp.low > i { background: #e0a030; }
  .hp.dead > i { background: #555; width: 100% !important; }
  .boss { color: #ff6a5a; }
  .gold { color: #f0c860; }
`;

export async function openBar(read: () => { hud: Hud | null; gold: number }, onClose: () => void): Promise<() => void> {
  const pip = api();
  if (!pip) throw new Error('Modo barra precisa do Chrome ou Edge no computador.');
  const win = await pip.requestWindow({ width: 380, height: 92 });
  const doc = win.document;
  const style = doc.createElement('style');
  style.textContent = CSS;
  doc.head.append(style);
  doc.title = 'Survidle';

  const top = doc.createElement('div');
  top.className = 'row';
  const stage = doc.createElement('span');
  stage.className = 'stage';
  const kills = doc.createElement('span');
  const gold = doc.createElement('span');
  gold.className = 'gold';
  top.append(stage, kills, gold);

  const squad = doc.createElement('div');
  squad.className = 'squad';

  const bottom = doc.createElement('div');
  bottom.className = 'row';
  const info = doc.createElement('span');
  bottom.append(info);

  doc.body.append(top, squad, bottom);

  const update = () => {
    const { hud, gold: g } = read();
    gold.textContent = `💰 ${g}`;
    if (!hud) return;
    stage.textContent = hud.stageName;
    kills.textContent = `☠ ${hud.kills}`;
    squad.replaceChildren(
      ...hud.survivors.map((s) => {
        const bar = doc.createElement('div');
        const pct = s.maxHp ? Math.round((s.hp / s.maxHp) * 100) : 0;
        bar.className = `hp${!s.alive ? ' dead' : pct < 35 ? ' low' : ''}`;
        bar.title = `${s.name} ${s.hp}/${s.maxHp}`;
        const fill = doc.createElement('i');
        fill.style.width = `${pct}%`;
        bar.append(fill);
        return bar;
      }),
    );
    if (hud.intermission) info.textContent = 'Próxima luta...';
    else if (hud.phase === 'walk') {
      info.className = '';
      info.textContent = `${hud.status} · onda ${hud.wave + 1}/${hud.molds.length}`;
    }
    else if (hud.boss) {
      info.className = 'boss';
      info.textContent = `${hud.boss.name}: ${hud.boss.hp}/${hud.boss.maxHp}`;
    } else {
      info.className = '';
      info.textContent = `${hud.status} · DPS ${hud.dps} · zumbis ${hud.zombies} · barulho ${hud.noisePct}%`;
    }
  };
  update();
  const timer = setInterval(update, 250);

  win.addEventListener('pagehide', () => {
    clearInterval(timer);
    onClose();
  });
  return () => win.close();
}
