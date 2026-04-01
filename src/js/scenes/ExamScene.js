class ExamScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ExamScene' });
        this.selectedCandidate = null;
        this.currentTab = 'candidates';
        this.contentContainer = null;
    }

    create() {
        this.add.image(400, 300, 'throne_room').setDisplaySize(800, 600);
        this.add.rectangle(400, 300, 800, 600, 0x000000, 0.5);

        this.add.text(400, 45, '「科举取士」', {
            font: 'bold 34px serif', fill: '#FFD700',
            stroke: '#5a0000', strokeThickness: 4
        }).setOrigin(0.5);

        this.contentContainer = this.add.container(0, 0);
        this.tabContainer = this.add.container(0, 0);
        this.renderTabs();
        this.renderContent();

        this.add.text(400, 565, '[ 返回主殿 ]', {
            font: '18px Arial', fill: '#cccccc'
        }).setOrigin(0.5).setInteractive()
            .on('pointerover', function () { this.setStyle({ fill: '#fff' }); })
            .on('pointerout', function () { this.setStyle({ fill: '#cccccc' }); })
            .on('pointerdown', () => this.scene.start('MenuScene'));
    }

    renderTabs() {
        this.tabContainer.removeAll(true);
        const tabs = [
            { key: 'candidates', label: '考生名录' },
            { key: 'officials', label: '官员任命' },
            { key: 'history', label: '历年金榜' }
        ];

        tabs.forEach((tab, i) => {
            const x = 200 + i * 200;
            const isActive = this.currentTab === tab.key;
            const color = isActive ? 0x4a2c0a : 0x2a1a05;
            
            const bg = this.add.graphics();
            bg.fillStyle(color, 0.95);
            bg.fillRoundedRect(x - 75, 85, 150, 40, 8);
            this.tabContainer.add(bg);

            const label = this.add.text(x, 105, tab.label, {
                font: 'bold 16px Arial',
                fill: isActive ? '#FFD700' : '#ffffff'
            }).setOrigin(0.5);
            this.tabContainer.add(label);

            bg.setInteractive(new Phaser.Geom.Rectangle(x - 75, 85, 150, 40), Phaser.Geom.Rectangle.Contains);
            bg.on('pointerdown', () => {
                if (this.currentTab !== tab.key) {
                    this.currentTab = tab.key;
                    this.switchTabWithAnimation();
                }
            });
        });
    }

    switchTabWithAnimation() {
        this.renderTabs();
        this.tweens.add({
            targets: this.contentContainer,
            alpha: 0,
            duration: 150,
            onComplete: () => {
                this.renderContent();
                this.contentContainer.setAlpha(0);
                this.tweens.add({
                    targets: this.contentContainer,
                    alpha: 1,
                    duration: 200
                });
            }
        });
    }

    renderContent() {
        this.contentContainer.removeAll(true);

        if (this.currentTab === 'candidates') {
            this.renderCandidates();
        } else if (this.currentTab === 'officials') {
            this.renderOfficials();
        } else {
            this.renderHistory();
        }
    }

    renderCandidates() {
        const examAvailable = window.ExamSystem.checkExamAvailable();
        const statusText = examAvailable 
            ? `✅ 可进行${window.ExamSystem.getExamLevelName()}` 
            : `⏳ 下次考试: 第${Math.ceil(window.ExamSystem.nextExamMonth / 12)}年 第${((window.ExamSystem.nextExamMonth - 1) % 12) + 1}月`;
        
        const status = this.add.text(400, 150, statusText, {
            font: '18px Arial',
            fill: examAvailable ? '#aaffaa' : '#ffcc88'
        }).setOrigin(0.5);
        this.contentContainer.add(status);

        const candidates = window.ExamSystem.currentCandidates;
        candidates.forEach((candidate, i) => {
            this.renderCandidateCard(candidate, i);
        });
    }

    renderCandidateCard(candidate, index) {
        const y = 200 + index * 70;
        const isSelected = this.selectedCandidate?.id === candidate.id;

        const bg = this.add.graphics();
        bg.fillStyle(isSelected ? 0x6b4a1a : 0x3a2a0a, 0.95);
        bg.fillRoundedRect(100, y, 600, 60, 8);
        this.contentContainer.add(bg);

        const name = this.add.text(140, y + 30, candidate.name, {
            font: 'bold 18px Arial', fill: '#FFD700'
        }).setOrigin(0, 0.5);
        this.contentContainer.add(name);

        const military = this.add.text(280, y + 30, `军力: ${candidate.military}`, {
            font: '14px Arial', fill: '#ff8888'
        }).setOrigin(0, 0.5);
        this.contentContainer.add(military);

        const prestige = this.add.text(400, y + 30, `威信: ${candidate.prestige}`, {
            font: '14px Arial', fill: '#88ccff'
        }).setOrigin(0, 0.5);
        this.contentContainer.add(prestige);

        const cost = this.add.text(520, y + 30, `经费: ${candidate.cost}两`, {
            font: '14px Arial', fill: '#FFD700'
        }).setOrigin(0, 0.5);
        this.contentContainer.add(cost);

        bg.setInteractive(new Phaser.Geom.Rectangle(100, y, 600, 60), Phaser.Geom.Rectangle.Contains);
        bg.on('pointerdown', () => {
            this.selectedCandidate = candidate;
            this.switchTabWithAnimation();
        });

        if (isSelected) {
            const btnBg = this.add.graphics();
            btnBg.fillStyle(0x2d5a2d, 0.9);
            btnBg.fillRoundedRect(620, y + 15, 80, 30, 6);
            this.contentContainer.add(btnBg);

            const btnLabel = this.add.text(660, y + 30, '派出', {
                font: 'bold 14px Arial', fill: '#ffffff'
            }).setOrigin(0.5);
            this.contentContainer.add(btnLabel);

            btnBg.setInteractive(new Phaser.Geom.Rectangle(620, y + 15, 80, 30), Phaser.Geom.Rectangle.Contains);
            btnBg.on('pointerdown', () => this.dispatchCandidate(candidate));
        }
    }

    dispatchCandidate(candidate) {
        const result = window.ExamSystem.selectCandidate(candidate);
        this.selectedCandidate = null;
        this.scene.get('HUDScene').updateHUD();
        this.showResultPopup(result.message);
    }

    renderOfficials() {
        const departments = [
            { key: 'hubu', name: '户部', desc: '+国库收入' },
            { key: 'bingbu', name: '兵部', desc: '+军力提升' },
            { key: 'gongbu', name: '工部', desc: '+建设效率' }
        ];

        departments.forEach((dept, i) => {
            const y = 170 + i * 90;
            const current = window.ExamSystem.departments[dept.key];

            const bg = this.add.graphics();
            bg.fillStyle(0x3a2a0a, 0.95);
            bg.fillRoundedRect(100, y, 600, 80, 8);
            this.contentContainer.add(bg);

            const title = this.add.text(140, y + 25, `${dept.name}主官`, {
                font: 'bold 18px Arial', fill: '#FFD700'
            }).setOrigin(0, 0.5);
            this.contentContainer.add(title);

            const desc = this.add.text(140, y + 50, dept.desc, {
                font: '14px Arial', fill: '#88cc88'
            }).setOrigin(0, 0.5);
            this.contentContainer.add(desc);

            if (current) {
                const name = this.add.text(350, y + 40, `${current.name} (${current.rank})`, {
                    font: '16px Arial', fill: '#ffffff'
                }).setOrigin(0, 0.5);
                this.contentContainer.add(name);

                const bonus = this.add.text(520, y + 40, `加成: +${current.abilityBonus}`, {
                    font: '14px Arial', fill: '#aaffaa'
                }).setOrigin(0, 0.5);
                this.contentContainer.add(bonus);
            } else {
                const empty = this.add.text(400, y + 40, '【 空缺 】', {
                    font: '16px Arial', fill: '#ff8888'
                }).setOrigin(0.5);
                this.contentContainer.add(empty);
            }
        });

        const reserveTitle = this.add.text(400, 450, '—— 储备官员 ——', {
            font: '16px Arial', fill: '#FFD700'
        }).setOrigin(0.5);
        this.contentContainer.add(reserveTitle);

        const reserves = window.ExamSystem.reserveOfficials;
        if (reserves.length === 0) {
            const empty = this.add.text(400, 490, '暂无储备官员，请先举行科举', {
                font: '14px Arial', fill: '#888888'
            }).setOrigin(0.5);
            this.contentContainer.add(empty);
        } else {
            reserves.forEach((official, i) => {
                const y = 480 + i * 45;
                this.renderOfficialAppointment(official, y);
            });
        }
    }

    renderOfficialAppointment(official, y) {
        const bg = this.add.graphics();
        bg.fillStyle(0x2a2a2a, 0.9);
        bg.fillRoundedRect(120, y, 560, 40, 6);
        this.contentContainer.add(bg);

        const name = this.add.text(160, y + 20, `${official.name} (${official.rank})`, {
            font: '14px Arial', fill: '#ffffff'
        }).setOrigin(0, 0.5);
        this.contentContainer.add(name);

        ['hubu', 'bingbu', 'gongbu'].forEach((dept, j) => {
            const bx = 360 + j * 90;
            const btnBg = this.add.graphics();
            btnBg.fillStyle(0x4a3a1a, 0.9);
            btnBg.fillRoundedRect(bx, y + 8, 70, 24, 4);
            this.contentContainer.add(btnBg);

            const btnLabel = this.add.text(bx + 35, y + 20, window.ExamSystem.getDepartmentName(dept), {
                font: '12px Arial', fill: '#FFD700'
            }).setOrigin(0.5);
            this.contentContainer.add(btnLabel);

            btnBg.setInteractive(new Phaser.Geom.Rectangle(bx, y + 8, 70, 24), Phaser.Geom.Rectangle.Contains);
            btnBg.on('pointerdown', () => {
                const result = window.ExamSystem.appointOfficial(official, dept);
                this.switchTabWithAnimation();
                this.showResultPopup(result.message);
            });
        });
    }

    renderHistory() {
        const history = window.ExamSystem.examHistory;
        if (history.length === 0) {
            const empty = this.add.text(400, 300, '暂无科举记录', {
                font: '20px Arial', fill: '#888888'
            }).setOrigin(0.5);
            this.contentContainer.add(empty);
            return;
        }

        history.slice(0, 8).forEach((record, i) => {
            const y = 170 + i * 45;
            const bg = this.add.graphics();
            bg.fillStyle(0x3a2a0a, 0.8);
            bg.fillRoundedRect(100, y, 600, 40, 6);
            this.contentContainer.add(bg);

            const date = this.add.text(140, y + 20, `第${record.year}年${record.month}月`, {
                font: '14px Arial', fill: '#cccccc'
            }).setOrigin(0, 0.5);
            this.contentContainer.add(date);

            const level = this.add.text(280, y + 20, record.level, {
                font: '14px Arial', fill: '#88ccff'
            }).setOrigin(0, 0.5);
            this.contentContainer.add(level);

            const candidate = this.add.text(400, y + 20, record.candidate, {
                font: '14px Arial', fill: '#ffffff'
            }).setOrigin(0, 0.5);
            this.contentContainer.add(candidate);

            const rankColors = { '状元': '#FFD700', '榜眼': '#c0c0c0', '探花': '#cd7f32', '落第': '#888888' };
            const rank = this.add.text(540, y + 20, record.result, {
                font: 'bold 14px Arial',
                fill: rankColors[record.result] || '#ffffff'
            }).setOrigin(0, 0.5);
            this.contentContainer.add(rank);
        });
    }

    showResultPopup(msg) {
        const panel = this.add.rectangle(400, 300, 500, 200, 0x1a1a1a, 0.95).setAlpha(0);
        const txt = this.add.text(400, 280, msg, {
            font: '20px Arial', fill: '#fff',
            wordWrap: { width: 400 }, align: 'center'
        }).setOrigin(0.5).setAlpha(0);
        const close = this.add.text(400, 350, '[ 知道了 ]', {
            font: '20px Arial', fill: '#FFD700'
        }).setOrigin(0.5).setAlpha(0).setInteractive();

        this.tweens.add({ targets: [panel, txt, close], alpha: 1, duration: 300 });
        close.on('pointerdown', () => {
            this.tweens.add({
                targets: [panel, txt, close], alpha: 0, duration: 200,
                onComplete: () => { panel.destroy(); txt.destroy(); close.destroy(); this.renderContent(); }
            });
        });
    }
}
