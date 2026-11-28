'use client';

import { useEffect, useRef } from 'react';

type Side = 'player' | 'boss';
type Result = 'victory' | 'defeat';

interface Props {
  color: string;
  side: Side | null;
  amount: number;
  strikeKey: number;
  result: Result | null;
}

interface SceneApi {
  playStrike: (side: Side, amount: number) => void;
  playFinish: (result: Result) => void;
}

function hexToNumber(hex: string): number {
  return Number.parseInt(hex.replace('#', ''), 16) || 0x3fbf9a;
}

/**
 * Phaser 3 battle scene: real-time animated arena driven by the deterministic
 * battle engine. React owns the rules and HP; the scene owns movement, particles,
 * damage numbers and cinematics.
 */
export function BattleScene({ color, side, amount, strikeKey, result }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const pendingStrike = useRef<{ side: Side; amount: number } | null>(null);
  const pendingResult = useRef<Result | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let game: import('phaser').Game | null = null;
    let cancelled = false;
    const colorNum = hexToNumber(color);

    (async () => {
      const Phaser = (await import('phaser')).default;
      if (cancelled) return;

      class ArenaScene extends Phaser.Scene {
        private player!: Phaser.GameObjects.Container;
        private boss!: Phaser.GameObjects.Container;
        private bossRing!: Phaser.GameObjects.Graphics;
        private playerX = 230;
        private playerY = 148;
        private bossX = 670;
        private bossY = 132;
        private hurt = false;

        constructor() {
          super('arena');
        }

        create() {
          const { width: W, height: H } = this.scale;

          const bg = this.add.graphics();
          bg.fillGradientStyle(0x101a17, 0x101a17, 0x0b0f0e, 0x0b0f0e, 1);
          bg.fillRect(0, 0, W, H);

          this.add.circle(W / 2, H / 2 + 10, 96, 0x3fbf9a, 0.03).setStrokeStyle(1, 0x3fbf9a, 0.18);
          this.add.circle(W / 2, H / 2 + 10, 128, 0x3fbf9a, 0.02).setStrokeStyle(1, 0xd8b26a, 0.14);
          this.add.circle(W / 2, H / 2 + 10, 160, 0x3fbf9a, 0.015).setStrokeStyle(1, 0x3fbf9a, 0.08);

          this.add.ellipse(this.playerX, 214, 220, 34, 0x3fbf9a, 0.08).setStrokeStyle(1, 0x3fbf9a, 0.3);
          this.add.ellipse(this.bossX, 208, 230, 36, colorNum, 0.08).setStrokeStyle(1, colorNum, 0.32);

          const spark = this.add.graphics();
          spark.fillStyle(0xffffff, 1);
          spark.fillCircle(4, 4, 4);
          spark.generateTexture('ws-spark', 8, 8);
          spark.destroy();

          // --- player: abstract scholar with an emerald aura and a blade ---
          const aura = this.add.circle(0, 4, 54, 0x3fbf9a, 0.1).setStrokeStyle(1, 0x3fbf9a, 0.3);
          const cloak = this.add.polygon(0, 22, [-26, 26, -16, -8, 0, -16, 16, -8, 26, 26], 0x1d4a3e, 1);
          cloak.setStrokeStyle(2, 0x3fbf9a, 0.55);
          const head = this.add.circle(0, -12, 15, 0xd9efe8, 1).setStrokeStyle(2, 0x3fbf9a, 0.65);
          const blade = this.add.rectangle(30, -6, 4, 56, 0xd8b26a, 1).setAngle(34);
          const hilt = this.add.rectangle(21, 20, 18, 4, 0xd8b26a, 1).setAngle(34);
          this.player = this.add.container(this.playerX, this.playerY, [aura, cloak, head, blade, hilt]);
          this.player.setDepth(10);

          // --- boss: floating sigil crystal with orbiting ward rings ---
          const bossAura = this.add.circle(0, 0, 66, colorNum, 0.09);
          const crystal = this.add.polygon(
            0,
            -2,
            [0, -56, 40, 0, 0, 56, -40, 0],
            0x171020,
            0.96,
          );
          crystal.setStrokeStyle(2.5, colorNum, 0.9);
          const core = this.add.circle(0, -2, 17, colorNum, 0.85);
          const coreInner = this.add.circle(0, -2, 7, 0xffffff, 0.9);
          const spine = this.add.rectangle(0, -2, 2, 84, colorNum, 0.45);
          this.boss = this.add.container(this.bossX, this.bossY, [bossAura, crystal, core, spine, coreInner]);
          this.boss.setDepth(10);

          this.bossRing = this.add.graphics({ x: this.bossX, y: this.bossY });
          this.bossRing.lineStyle(1, colorNum, 0.35);
          this.bossRing.strokeCircle(0, 0, 78);
          this.bossRing.lineStyle(1, colorNum, 0.16);
          this.bossRing.strokeCircle(0, 0, 96);
          this.bossRing.setDepth(9);

          this.tweens.add({
            targets: this.player,
            y: this.playerY - 5,
            duration: 2200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
          this.tweens.add({
            targets: this.boss,
            y: this.bossY - 9,
            duration: 2700,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
          this.tweens.add({ targets: this.bossRing, angle: 360, duration: 24000, repeat: -1 });
          this.tweens.add({
            targets: core,
            alpha: { from: 0.55, to: 1 },
            duration: 1400,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });

          const fight = this.add
            .text(W / 2, H / 2 - 4, 'FIGHT', {
              fontFamily: 'Georgia, serif',
              fontSize: '40px',
              color: '#d8b26a',
            })
            .setOrigin(0.5)
            .setAlpha(0)
            .setDepth(30);
          this.tweens.add({
            targets: fight,
            alpha: { from: 0, to: 1 },
            scale: { from: 0.7, to: 1 },
            duration: 380,
            yoyo: true,
            hold: 340,
            onComplete: () => fight.destroy(),
          });

          const api: SceneApi = {
            playStrike: (who, dmg) => this.playStrike(who, dmg),
            playFinish: (res) => this.playFinish(res),
          };
          apiRef.current = api;
          if (pendingStrike.current) {
            const p = pendingStrike.current;
            pendingStrike.current = null;
            api.playStrike(p.side, p.amount);
          }
          if (pendingResult.current) {
            const r = pendingResult.current;
            pendingResult.current = null;
            api.playFinish(r);
          }
        }

        private burst(x: number, y: number, tint: number, quantity = 20) {
          const emitter = this.add.particles(x, y, 'ws-spark', {
            speed: { min: 90, max: 280 },
            angle: { min: 0, max: 360 },
            lifespan: { min: 280, max: 640 },
            scale: { start: 1, end: 0 },
            quantity,
            tint,
            blendMode: 'ADD',
          });
          emitter.setDepth(25);
          this.time.delayedCall(720, () => emitter.destroy());
        }

        private impact(defender: Phaser.GameObjects.Container, dmg: number, byPlayer: boolean) {
          this.cameras.main.shake(190, 0.009);
          this.cameras.main.flash(110, byPlayer ? 30 : 140, byPlayer ? 170 : 26, byPlayer ? 120 : 26, false);
          defender.setAlpha(0.4);
          this.time.delayedCall(110, () => defender.setAlpha(1));

          const baseX = defender === this.player ? this.playerX : this.bossX;
          this.tweens.add({
            targets: defender,
            x: baseX + (defender === this.player ? -18 : 18),
            duration: 95,
            yoyo: true,
            ease: 'Quad.easeOut',
          });

          this.burst(defender.x, defender.y, byPlayer ? 0x8cf5d1 : 0xff8b8b);
          if (!byPlayer) this.burst(this.boss.x, this.boss.y, 0xffb3b3, 8);

          const text = this.add
            .text(defender.x, defender.y - 64, `-${dmg}`, {
              fontFamily: 'Georgia, serif',
              fontSize: '36px',
              color: byPlayer ? '#ff9d9d' : '#ffb3b3',
              stroke: '#120607',
              strokeThickness: 4,
            })
            .setOrigin(0.5)
            .setDepth(30);
          this.tweens.add({
            targets: text,
            y: text.y - 58,
            alpha: 0,
            scale: 1.25,
            duration: 950,
            ease: 'Quad.easeOut',
            onComplete: () => text.destroy(),
          });
        }

        private playStrike(who: Side, dmg: number) {
          if (this.hurt) return;
          this.hurt = true;
          const byPlayer = who === 'player';
          const attacker = byPlayer ? this.player : this.boss;
          const baseX = byPlayer ? this.playerX : this.bossX;
          const dir = byPlayer ? 1 : -1;
          this.tweens.add({
            targets: attacker,
            x: baseX + 54 * dir,
            duration: 150,
            yoyo: true,
            ease: 'Quad.easeOut',
          });
          this.time.delayedCall(150, () => {
            this.impact(byPlayer ? this.boss : this.player, dmg, byPlayer);
            this.hurt = false;
          });
        }

        private playFinish(res: Result) {
          this.tweens.killTweensOf([this.player, this.boss, this.bossRing]);
          const isVictory = res === 'victory';
          const target = isVictory ? this.boss : this.player;
          this.tweens.add({
            targets: target,
            alpha: 0.12,
            angle: isVictory ? 14 : -10,
            y: target.y + 24,
            duration: 900,
            ease: 'Quad.easeOut',
          });
          if (isVictory) {
            this.burst(this.boss.x, this.boss.y, 0xd8b26a, 40);
            this.burst(this.boss.x, this.boss.y, 0x8cf5d1, 20);
          }

          const { width: W, height: H } = this.scale;
          const label = this.add
            .text(W / 2, H / 2 - 6, isVictory ? 'VICTORY' : 'DEFEAT', {
              fontFamily: 'Georgia, serif',
              fontSize: '54px',
              color: isVictory ? '#d8b26a' : '#e07171',
              stroke: '#0a0c0b',
              strokeThickness: 6,
            })
            .setOrigin(0.5)
            .setAlpha(0)
            .setScale(0.7)
            .setDepth(40);
          this.tweens.add({
            targets: label,
            alpha: 1,
            scale: 1,
            duration: 620,
            ease: 'Back.easeOut',
          });
        }
      }

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: host,
        width: 900,
        height: 260,
        transparent: true,
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        audio: { noAudio: true },
        scene: [ArenaScene],
      });
    })();

    return () => {
      cancelled = true;
      apiRef.current = null;
      if (game) game.destroy(true);
    };
  }, [color]);

  useEffect(() => {
    if (!strikeKey || !side) return;
    if (apiRef.current) apiRef.current.playStrike(side, amount);
    else pendingStrike.current = { side, amount };
  }, [strikeKey, side, amount]);

  useEffect(() => {
    if (!result) return;
    if (apiRef.current) apiRef.current.playFinish(result);
    else pendingResult.current = result;
  }, [result]);

  return <div className="phaser-stage" ref={hostRef} aria-hidden />;
}
