const ui = {
  startScreen: document.querySelector("#start-screen"),
  gameScreen: document.querySelector("#game-screen"),
  endingScreen: document.querySelector("#ending-screen"),
  startButton: document.querySelector("#start-button"),
  restartButton: document.querySelector("#restart-button"),
  flowerCounter: document.querySelector("#flower-counter"),
  miniStatus: document.querySelector("#mini-status"),
  dialogue: document.querySelector("#dialogue"),
  endingDetails: document.querySelector("#ending-details"),
  controls: Array.from(document.querySelectorAll(".control-button")),
};

const inputState = {
  left: false,
  right: false,
  jump: false,
  jumpQueued: false,
};

const progress = {
  flowers: 0,
  totalFlowers: 12,
  foundZoo6: false,
  completed: false,
};

const world = {
  width: 3560,
  height: window.innerHeight,
  groundY: Math.max(370, window.innerHeight - 142),
};

let game;
let gameplayScene;

class ArwaQuestScene extends Phaser.Scene {
  constructor() {
    super("ArwaQuest");
  }

  create() {
    gameplayScene = this;
    this.configureWorldLayout();
    this.registry.set("flowers", 0);
    this.registry.set("zoo6", false);
    progress.flowers = 0;
    progress.foundZoo6 = false;
    progress.completed = false;
    updateFlowerHud();
    setStatus("Collect royal flowers");
    showDialogue("");

    this.physics.world.setBounds(0, 0, world.width, world.height);
    this.cameras.main.setBounds(0, 0, world.width, world.height);
    this.cameras.main.setBackgroundColor("#9fe7ff");
    this.createTextures();
    this.createWorld();
    this.createPlayer();
    this.createCollectibles();
    this.createObstacles();
    this.createSigns();
    this.createCastle();
    this.setupCollisions();
    this.setupKeyboard();
  }

  update() {
    if (!this.player || progress.completed) {
      return;
    }

    this.applyMovement();
    this.updateDialogue();
    this.updateParallax();
    this.checkZoo6();
  }

  configureWorldLayout() {
    world.height = this.scale.height;
    world.groundY = Math.max(340, this.scale.height - 142);
  }

  createTextures() {
    const gfx = this.add.graphics();

    gfx.clear();
    gfx.fillStyle(0xff8fb8, 1);
    gfx.fillRect(8, 16, 24, 26);
    gfx.fillStyle(0x5d356e, 1);
    gfx.fillRect(10, 8, 20, 14);
    gfx.fillRect(6, 14, 8, 22);
    gfx.fillRect(26, 14, 8, 22);
    gfx.fillStyle(0xffd37a, 1);
    gfx.fillRect(12, 2, 16, 7);
    gfx.fillRect(15, -2, 4, 6);
    gfx.fillRect(22, -2, 4, 6);
    gfx.fillStyle(0xffd3bd, 1);
    gfx.fillRect(13, 11, 14, 10);
    gfx.fillStyle(0x342237, 1);
    gfx.fillRect(16, 14, 3, 3);
    gfx.fillRect(23, 14, 3, 3);
    gfx.fillRect(18, 19, 6, 2);
    gfx.fillStyle(0xffffff, 1);
    gfx.fillRect(12, 42, 8, 8);
    gfx.fillRect(24, 42, 8, 8);
    gfx.generateTexture("arwa", 40, 52);

    gfx.clear();
    gfx.fillStyle(0xff7ca8, 1);
    gfx.fillRect(14, 6, 7, 7);
    gfx.fillRect(6, 14, 7, 7);
    gfx.fillRect(22, 14, 7, 7);
    gfx.fillRect(14, 22, 7, 7);
    gfx.fillStyle(0xfff0a7, 1);
    gfx.fillRect(14, 14, 7, 7);
    gfx.fillStyle(0x34aa6d, 1);
    gfx.fillRect(16, 28, 4, 14);
    gfx.fillRect(20, 34, 8, 4);
    gfx.generateTexture("flower", 36, 44);

    gfx.clear();
    gfx.fillStyle(0xffc0d6, 1);
    gfx.fillRect(2, 10, 40, 28);
    gfx.fillStyle(0xd44b7a, 1);
    gfx.fillRect(8, 4, 28, 8);
    gfx.fillRect(14, 0, 16, 8);
    gfx.fillStyle(0xffe0eb, 1);
    gfx.fillRect(10, 16, 24, 16);
    gfx.fillStyle(0x342237, 1);
    gfx.fillRect(13, 20, 5, 5);
    gfx.fillRect(26, 20, 5, 5);
    gfx.fillRect(18, 29, 10, 2);
    gfx.generateTexture("sleepyRock", 44, 40);

    gfx.clear();
    gfx.fillStyle(0x8d6a3b, 1);
    gfx.fillRect(14, 16, 8, 32);
    gfx.fillStyle(0xfff3d6, 1);
    gfx.fillRect(0, 0, 52, 24);
    gfx.lineStyle(3, 0x342237, 1);
    gfx.strokeRect(0, 0, 52, 24);
    gfx.generateTexture("sign", 52, 52);

    gfx.clear();
    gfx.fillStyle(0x2f9f69, 1);
    gfx.fillRect(8, 18, 72, 38);
    gfx.fillStyle(0x55c985, 1);
    gfx.fillRect(0, 28, 90, 30);
    gfx.fillStyle(0x1f8754, 1);
    gfx.fillRect(18, 8, 34, 20);
    gfx.fillRect(54, 12, 26, 20);
    gfx.generateTexture("bush", 96, 62);

    gfx.clear();
    gfx.fillStyle(0xffd4e7, 1);
    gfx.fillRect(0, 100, 220, 150);
    gfx.fillStyle(0xffb3d1, 1);
    gfx.fillRect(20, 56, 56, 194);
    gfx.fillRect(144, 56, 56, 194);
    gfx.fillStyle(0xfff0a7, 1);
    gfx.fillRect(28, 20, 40, 38);
    gfx.fillRect(152, 20, 40, 38);
    gfx.fillStyle(0x6c62d9, 1);
    gfx.fillRect(76, 136, 68, 114);
    gfx.fillStyle(0xffffff, 1);
    gfx.fillRect(40, 92, 22, 22);
    gfx.fillRect(160, 92, 22, 22);
    gfx.fillStyle(0x342237, 1);
    gfx.fillRect(0, 244, 220, 8);
    gfx.generateTexture("castle", 220, 252);

    gfx.clear();
    gfx.fillStyle(0x7ad5ff, 1);
    gfx.fillRect(10, 14, 78, 22);
    gfx.fillRect(28, 2, 48, 30);
    gfx.fillStyle(0xffffff, 1);
    gfx.fillRect(12, 10, 72, 20);
    gfx.generateTexture("cloud", 96, 42);

    gfx.destroy();
  }

  createWorld() {
    this.clouds = this.add.group();
    [
      [140, 86],
      [520, 64],
      [980, 112],
      [1460, 72],
      [2040, 96],
      [2620, 68],
      [3200, 116],
    ].forEach(([x, y], index) => {
      const cloud = this.add.image(x, y, "cloud").setScale(index % 2 ? 1.25 : 1);
      cloud.setScrollFactor(0.42);
      this.clouds.add(cloud);
    });

    this.add.rectangle(world.width / 2, world.groundY + 38, world.width, 156, 0x91e6a5).setOrigin(0.5, 0);
    this.add.rectangle(world.width / 2, world.groundY, world.width, 14, 0x34aa6d).setOrigin(0.5, 0);

    for (let x = 20; x < world.width; x += 82) {
      const color = x % 164 === 0 ? 0xfff0a7 : 0xffffff;
      this.add.rectangle(x, world.groundY + 14, 32, 8, color).setOrigin(0, 0);
    }

    this.platforms = this.physics.add.staticGroup();
    const groundBody = this.add.zone(world.width / 2, world.groundY + 82, world.width, 164);
    this.physics.add.existing(groundBody, true);
    this.platforms.add(groundBody);

    const platforms = [
      [450, world.groundY - 84, 210],
      [820, world.groundY - 124, 170],
      [1240, world.groundY - 88, 220],
      [1640, world.groundY - 132, 175],
      [2050, world.groundY - 92, 210],
      [2480, world.groundY - 130, 180],
    ];

    platforms.forEach(([x, y, width]) => {
      const block = this.add.rectangle(x, y, width, 24, 0xfff3d6).setStrokeStyle(4, 0x34aa6d);
      this.physics.add.existing(block, true);
      this.platforms.add(block);
    });

    [
      [300, world.groundY - 38],
      [1080, world.groundY - 38],
      [1980, world.groundY - 38],
      [2820, world.groundY - 38],
    ].forEach(([x, y]) => {
      this.add.image(x, y, "bush").setDepth(2);
    });

    this.zooPlaque = this.add
      .text(1991, world.groundY - 63, "Zoo6", {
        fontFamily: '"Courier New", monospace',
        fontSize: "16px",
        color: "#342237",
        backgroundColor: "rgba(255,243,214,0.88)",
        padding: { x: 4, y: 2 },
      })
      .setDepth(1)
      .setAlpha(0.7);
  }

  createPlayer() {
    this.player = this.physics.add.sprite(90, world.groundY - 100, "arwa");
    this.player.setCollideWorldBounds(true);
    this.player.setDragX(1400);
    this.player.setMaxVelocity(245, 560);
    this.player.body.setSize(24, 44).setOffset(8, 8);
    this.player.setDepth(5);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12, 0, 70);
  }

  createCollectibles() {
    this.flowers = this.physics.add.staticGroup();
    const flowerPositions = [
      [260, world.groundY - 62],
      [510, world.groundY - 138],
      [770, world.groundY - 62],
      [850, world.groundY - 180],
      [1130, world.groundY - 62],
      [1250, world.groundY - 142],
      [1585, world.groundY - 180],
      [1745, world.groundY - 62],
      [2060, world.groundY - 144],
      [2415, world.groundY - 62],
      [2505, world.groundY - 180],
      [3005, world.groundY - 62],
    ];

    flowerPositions.forEach(([x, y]) => {
      const flower = this.flowers.create(x, y, "flower");
      flower.refreshBody();
      this.tweens.add({
        targets: flower,
        y: y - 8,
        duration: 900,
        yoyo: true,
        repeat: -1,
        ease: "Sine.inOut",
      });
    });

    progress.totalFlowers = flowerPositions.length;
    updateFlowerHud();
  }

  createObstacles() {
    this.obstacles = this.physics.add.staticGroup();
    [
      [640, world.groundY - 18],
      [1430, world.groundY - 18],
      [2290, world.groundY - 18],
      [2730, world.groundY - 18],
    ].forEach(([x, y]) => {
      const rock = this.obstacles.create(x, y, "sleepyRock");
      rock.body.setSize(38, 28).setOffset(3, 12);
      rock.refreshBody();
    });
  }

  createSigns() {
    this.signs = [
      {
        x: 360,
        y: world.groundY - 42,
        message: "Royal sign: castle missing. Probably walked away.",
      },
      {
        x: 1160,
        y: world.groundY - 42,
        message: "Tiny cloud report: Arwa looks very heroic today.",
      },
      {
        x: 1925,
        y: world.groundY - 42,
        message: "Suspicious bush noises: z...oo...6?",
        zoo: true,
      },
      {
        x: 2925,
        y: world.groundY - 42,
        message: "Castle ahead. Please arrive dramatically.",
      },
    ];

    this.signs.forEach((sign) => {
      this.add.image(sign.x, sign.y, "sign").setDepth(3);
    });
  }

  createCastle() {
    this.castle = this.add.image(3345, world.groundY - 126, "castle").setDepth(1);
    this.goalZone = this.add.zone(3260, world.groundY - 72, 130, 144);
    this.physics.add.existing(this.goalZone, true);
  }

  setupCollisions() {
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.overlap(this.player, this.flowers, (_, flower) => this.collectFlower(flower));
    this.physics.add.overlap(this.player, this.obstacles, () => this.bumpObstacle());
    this.physics.add.overlap(this.player, this.goalZone, () => this.completeAdventure());
  }

  setupKeyboard() {
    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      altLeft: Phaser.Input.Keyboard.KeyCodes.A,
      altRight: Phaser.Input.Keyboard.KeyCodes.D,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      altJump: Phaser.Input.Keyboard.KeyCodes.W,
    });
  }

  applyMovement() {
    const left = inputState.left || this.keys.left.isDown || this.keys.altLeft.isDown;
    const right = inputState.right || this.keys.right.isDown || this.keys.altRight.isDown;
    const jump = inputState.jumpQueued || this.keys.jump.isDown || this.keys.up.isDown || this.keys.altJump.isDown;
    const onGround = this.player.body.blocked.down || this.player.body.touching.down;

    if (left && !right) {
      this.player.setVelocityX(-220);
      this.player.setFlipX(true);
    } else if (right && !left) {
      this.player.setVelocityX(220);
      this.player.setFlipX(false);
    } else {
      this.player.setVelocityX(0);
    }

    if (jump && onGround) {
      this.player.setVelocityY(-430);
      this.tweens.add({
        targets: this.player,
        angle: this.player.flipX ? -5 : 5,
        duration: 90,
        yoyo: true,
      });
    }

    inputState.jumpQueued = false;
  }

  updateDialogue() {
    let activeMessage = "";

    for (const sign of this.signs) {
      if (Math.abs(this.player.x - sign.x) < 92 && Math.abs(this.player.y - sign.y) < 122) {
        activeMessage = sign.message;
        if (sign.zoo) {
          progress.foundZoo6 = true;
          this.registry.set("zoo6", true);
          setStatus("Zoo6 spotted");
        }
        break;
      }
    }

    showDialogue(activeMessage);
  }

  updateParallax() {
    this.clouds.children.iterate((cloud, index) => {
      cloud.y += Math.sin(this.time.now / 900 + index) * 0.015;
    });
  }

  checkZoo6() {
    if (!progress.foundZoo6 && Phaser.Math.Distance.Between(this.player.x, this.player.y, 1998, world.groundY - 52) < 120) {
      progress.foundZoo6 = true;
      this.registry.set("zoo6", true);
      setStatus("Zoo6 spotted");
      showDialogue("A hidden plaque whispers: Zoo6.");
      this.tweens.add({
        targets: this.zooPlaque,
        alpha: 1,
        scale: 1.14,
        duration: 120,
        yoyo: true,
      });
    }
  }

  collectFlower(flower) {
    flower.disableBody(true, true);
    progress.flowers += 1;
    updateFlowerHud();
    setStatus(progress.flowers === progress.totalFlowers ? "Castle time" : "Flower acquired");
    showDialogue(randomFlowerLine());
  }

  bumpObstacle() {
    if (this.lastBumpAt && this.time.now - this.lastBumpAt < 700) {
      return;
    }

    this.lastBumpAt = this.time.now;
    const direction = this.player.flipX ? 1 : -1;
    this.player.setVelocity(direction * 170, -260);
    setStatus("Silly obstacle");
    showDialogue("The sleepy rock says: absolutely not.");
    this.cameras.main.shake(120, 0.004);
  }

  completeAdventure() {
    if (progress.completed) {
      return;
    }

    progress.completed = true;
    setStatus("Castle found");
    const bonus = progress.foundZoo6 ? " You also found the tiny Zoo6 secret." : "";
    ui.endingDetails.textContent = `Arwa brought ${progress.flowers} flower${progress.flowers === 1 ? "" : "s"} to the castle.${bonus}`;
    this.player.setVelocity(0, 0);
    this.tweens.add({
      targets: this.player,
      y: this.player.y - 18,
      duration: 260,
      yoyo: true,
      onComplete: () => {
        showEnding();
      },
    });
  }
}

function randomFlowerLine() {
  const lines = [
    "A flower joined Team Arwa.",
    "This flower has excellent royal taste.",
    "The garden gasped politely.",
    "Flower collected. Crown sparkle increased.",
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}

function updateFlowerHud() {
  ui.flowerCounter.textContent = `${progress.flowers} / ${progress.totalFlowers}`;
}

function setStatus(text) {
  ui.miniStatus.textContent = text;
}

function showDialogue(text) {
  ui.dialogue.textContent = text;
  ui.dialogue.classList.toggle("is-visible", Boolean(text));
}

function showOnly(screen) {
  ui.startScreen.classList.toggle("is-active", screen === "start");
  ui.gameScreen.classList.toggle("is-active", screen === "game");
  ui.endingScreen.classList.toggle("is-active", screen === "ending");
}

function startAdventure() {
  showOnly("game");
  if (!game) {
    game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: "game-root",
      backgroundColor: "#9fe7ff",
      pixelArt: true,
      roundPixels: true,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: window.innerWidth,
        height: window.innerHeight,
      },
      physics: {
        default: "arcade",
        arcade: {
          gravity: { y: 880 },
          debug: false,
        },
      },
      scene: ArwaQuestScene,
    });
  } else if (gameplayScene) {
    gameplayScene.scene.restart();
  }
}

function showEnding() {
  setTimeout(() => showOnly("ending"), 250);
}

function bindControls() {
  ui.controls.forEach((button) => {
    const action = button.dataset.action;

    const press = (event) => {
      event.preventDefault();
      button.classList.add("is-pressed");
      if (action === "jump") {
        inputState.jump = true;
        inputState.jumpQueued = true;
      } else {
        inputState[action] = true;
      }
    };

    const release = (event) => {
      event.preventDefault();
      button.classList.remove("is-pressed");
      if (action === "jump") {
        inputState.jump = false;
      } else {
        inputState[action] = false;
      }
    };

    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("pointerleave", release);
  });

  window.addEventListener("blur", () => {
    inputState.left = false;
    inputState.right = false;
    inputState.jump = false;
    inputState.jumpQueued = false;
    ui.controls.forEach((button) => button.classList.remove("is-pressed"));
  });
}

ui.startButton.addEventListener("click", startAdventure);
ui.restartButton.addEventListener("click", startAdventure);
bindControls();
showOnly("start");
