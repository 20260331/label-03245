class ExamScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ExamScene' });
        this.currentTab = 'examinees';
        this.selectedExaminee = null;
    }

    create() {
        this.add.image(400, 300, 'throne_room').setDisplaySize(800, 600);
        this.add.rectangle(400, 300, 800, 600, 0x000000, 0.5);

        this.add.text(400, 45, '「科举大典」', {
            font: 'bold 34px serif', fill: '#FFD700',
            stroke: '#5a0000', strokeThickness: 4
        }).setOrigin(0.5);

        this.createTabs();
        this.createContentPanel();

        this.add.text(400, 570, '[ 返回主殿 ]', {
            font: '18px Arial', fill: '#cccccc'
        }).setOrigin(0.5).setInteractive()
            .on('pointerover', function () { this.setStyle({ fill: '#fff' }); })
            .on('pointerout', function () { this.setStyle({ fill: '#cccccc' }); })
            .on('pointerdown', () => this.scene.start('MenuScene'));

        this.renderContent();
    }

    createTabs() {
        const tabs = [
            { key: 'examinees', label: '考生列表' },
            { key: 'officials', label: '储备官员' },
            { key: 'history', label: '科举历史' }
        ];

        tabs.forEach((tab, i) => {
            const x = 200 + i * 150;
            const isActive = this.currentTab === tab.key;

            const tabBg = this.add.graphics();
            tabBg.fillStyle(isActive ? 0x6b3a2a : 0x3a3a3a, 0.9);
            tabBg.fillRoundedRect(x - 60, 75, 120, 35, 6);

            const tabTxt = this.add.text(x, 92, tab.label, {
                font: 'bold 16px Arial', fill: isActive ? '#FFD700' : '#aaa'
            }).setOrigin(0.5);

            tabBg.setInteractive(new Phaser.Geom.Rectangle(x - 60, 75, 120, 35), Phaser.Geom.Rectangle.Contains);
            tabBg.on('pointerdown', () => {
                this.currentTab = tab.key;
                this.scene.restart();
            });
        });
    }

    createContentPanel() {
        const panelBg = this.add.graphics();
        panelBg.fillStyle(0x000000, 0.7);
        panelBg.fillRoundedRect(50, 120, 700, 430, 10);
    }

    renderContent() {
        switch (this.currentTab) {
            case 'examinees':
                this.renderExaminees();
                break;
            case 'officials':
                this.renderOfficials();
                break;
            case 'history':
                this.renderHistory();
                break;
        }
    }

    renderExaminees() {
        const examSys = window.GameApp.examSystem;

        this.add.text(400, 140, `当前阶段：${examSys.examLevels[examSys.currentExamLevel]}`, {
            font: 'bold 18px Arial', fill: '#FFD700'
        }).setOrigin(0.5);

        const available = examSys.checkExamAvailable();
        const monthsRemaining = 3 - examSys.examMonthCounter;
        let yStart = 200;

        if (available) {
            this.add.text(400, 168, '✅ 考试已就绪，请选择考生参赛', {
                font: 'bold 17px Arial', fill: '#aaffaa'
            }).setOrigin(0.5);
            yStart = 200;
        } else {
            this.add.text(400, 162, `⏳ 距离下次考试还需 ${monthsRemaining} 个月`, {
                font: 'bold 17px Arial', fill: '#ffcc66'
            }).setOrigin(0.5);

            const progressBg = this.add.graphics();
            progressBg.fillStyle(0x333333, 1);
            progressBg.fillRoundedRect(200, 175, 400, 14, 7);
            
            const progressBar = this.add.graphics();
            progressBar.fillStyle(0xFFD700, 1);
            progressBar.fillRoundedRect(200, 175, 400 * (examSys.examMonthCounter / 3), 14, 7);

            this.add.text(400, 182, `${examSys.examMonthCounter}/3 个月`, {
                font: '11px Arial', fill: '#000'
            }).setOrigin(0.5);

            const skipBtnBg = this.add.graphics();
            skipBtnBg.fillStyle(0x6b4a2a, 0.9);
            skipBtnBg.fillRoundedRect(280, 198, 240, 36, 8);
            
            const skipBtnTxt = this.add.text(400, 216, '🌙  休养生息，前往下个月', {
                font: 'bold 15px Arial', fill: '#ffddaa'
            }).setOrigin(0.5);

            skipBtnBg.setInteractive(new Phaser.Geom.Rectangle(280, 198, 240, 36), Phaser.Geom.Rectangle.Contains);
            skipBtnBg.on('pointerover', () => { skipBtnBg.clear(); skipBtnBg.fillStyle(0x8b6a3a, 1); skipBtnBg.fillRoundedRect(280, 198, 240, 36, 8); });
            skipBtnBg.on('pointerout', () => { skipBtnBg.clear(); skipBtnBg.fillStyle(0x6b4a2a, 0.9); skipBtnBg.fillRoundedRect(280, 198, 240, 36, 8); });
            skipBtnBg.on('pointerdown', () => this.advanceToNextMonth());
            
            yStart = 255;
        }

        if (examSys.examinees.length === 0) {
            examSys.generateExaminees();
        }

        examSys.examinees.forEach((ex, i) => {
            const y = yStart + i * 50;
            this.renderExamineeCard(ex, y, available);
        });

        this.renderAppointedOfficialsStatus();
    }

    renderExamineeCard(examinee, y, canExam) {
        const isSelected = this.selectedExaminee === examinee.id;
        const cardBg = this.add.graphics();
        cardBg.fillStyle(isSelected ? 0x6b5a2a : 0x2a2a2a, 0.9);
        cardBg.fillRoundedRect(70, y, 660, 48, 6);

        this.add.text(100, y + 24, examinee.name, {
            font: 'bold 18px Arial', fill: '#FFD700'
        }).setOrigin(0, 0.5);

        this.add.text(220, y + 24, `军力: ${examinee.military}`, {
            font: '14px Arial', fill: '#ff8888'
        }).setOrigin(0, 0.5);

        this.add.text(330, y + 24, `威信: ${examinee.prestige}`, {
            font: '14px Arial', fill: '#88ff88'
        }).setOrigin(0, 0.5);

        this.add.text(440, y + 24, `经费: ${examinee.cost} 两`, {
            font: '14px Arial', fill: '#ffff88'
        }).setOrigin(0, 0.5);

        if (canExam) {
            const btnBg = this.add.graphics();
            btnBg.fillStyle(0x2d6a4f, 0.9);
            btnBg.fillRoundedRect(550, y + 8, 150, 32, 6);

            const btnTxt = this.add.text(625, y + 24, '📜  派驻参赛', {
                font: 'bold 14px Arial', fill: '#fff'
            }).setOrigin(0.5);

            btnBg.setInteractive(new Phaser.Geom.Rectangle(550, y + 8, 150, 32), Phaser.Geom.Rectangle.Contains);
            btnBg.on('pointerdown', () => this.dispatchExaminee(examinee));
        } else {
            this.add.text(625, y + 24, '🔒  未到考期', {
                font: '14px Arial', fill: '#666'
            }).setOrigin(0.5);
        }
    }

    dispatchExaminee(examinee) {
        const examSys = window.GameApp.examSystem;
        
        if (window.GameData.treasury < examinee.cost) {
            this.showPopup('国库银两不足，无法派遣考生！', 'error');
            return;
        }

        const selected = examSys.selectExaminee(examinee.id);
        if (!selected) {
            this.showPopup('考生选择失败！', 'error');
            return;
        }

        const result = examSys.conductExam(selected);
        const gradeColors = {
            '状元': '#FFD700',
            '榜眼': '#C0C0C0',
            '探花': '#CD7F32',
            '落第': '#888888'
        };

        const message = result.grade === '落第'
            ? `${selected.name} 在${result.level}中落第，名落孙山。`
            : `🎉 ${selected.name} 高中${result.level}${result.grade}！已进入官员储备。`;

        this.showPopup(message, result.grade !== '落第' ? 'success' : 'info');
        this.scene.get('HUDScene').updateHUD();
    }

    renderOfficials() {
        const examSys = window.GameApp.examSystem;
        const departments = [
            { key: 'hubu', name: '户部', desc: '国库收入' },
            { key: 'bingbu', name: '兵部', desc: '军力提升' },
            { key: 'gongbu', name: '工部', desc: '建设效率' }
        ];

        this.add.text(400, 145, '「官员任命」', {
            font: 'bold 18px Arial', fill: '#FFD700'
        }).setOrigin(0.5);

        departments.forEach((dept, i) => {
            const y = 170 + i * 50;
            const official = examSys.appointedOfficials[dept.key];
            
            const deptBg = this.add.graphics();
            deptBg.fillStyle(0x3a3a5a, 0.8);
            deptBg.fillRoundedRect(70, y, 660, 42, 6);

            this.add.text(100, y + 21, `${dept.name}尚书`, {
                font: 'bold 16px Arial', fill: '#aaddff'
            }).setOrigin(0, 0.5);

            this.add.text(220, y + 21, `(${dept.desc})`, {
                font: '14px Arial', fill: '#888'
            }).setOrigin(0, 0.5);

            if (official) {
                this.add.text(350, y + 21, `${official.name} [${official.grade}]`, {
                    font: '15px Arial', fill: '#FFD700'
                }).setOrigin(0, 0.5);
            } else {
                this.add.text(350, y + 21, '（空缺）', {
                    font: '14px Arial', fill: '#666'
                }).setOrigin(0, 0.5);
            }
        });

        this.add.text(400, 330, '「储备官员」', {
            font: 'bold 18px Arial', fill: '#FFD700'
        }).setOrigin(0.5);

        if (examSys.reserveOfficials.length === 0) {
            this.add.text(400, 370, '暂无储备官员，请通过科举选拔人才', {
                font: '15px Arial', fill: '#888'
            }).setOrigin(0.5);
            return;
        }

        examSys.reserveOfficials.forEach((off, i) => {
            const y = 355 + i * 45;
            this.renderReserveOfficial(off, y);
        });
    }

    renderReserveOfficial(official, y) {
        const cardBg = this.add.graphics();
        cardBg.fillStyle(0x2a4a2a, 0.8);
        cardBg.fillRoundedRect(70, y, 660, 38, 6);

        this.add.text(100, y + 19, `${official.name} [${official.grade}]`, {
            font: 'bold 15px Arial', fill: '#aaffaa'
        }).setOrigin(0, 0.5);

        const departments = [
            { key: 'hubu', name: '户部' },
            { key: 'bingbu', name: '兵部' },
            { key: 'gongbu', name: '工部' }
        ];

        departments.forEach((dept, j) => {
            const btnX = 300 + j * 120;
            const btnBg = this.add.graphics();
            btnBg.fillStyle(0x2d5a4f, 0.9);
            btnBg.fillRoundedRect(btnX, y + 4, 85, 28, 4);

            const btnTxt = this.add.text(btnX + 42, y + 19, `任命${dept.name}`, {
                font: '12px Arial', fill: '#fff'
            }).setOrigin(0.5);

            btnBg.setInteractive(new Phaser.Geom.Rectangle(btnX, y + 4, 85, 28), Phaser.Geom.Rectangle.Contains);
            btnBg.on('pointerdown', () => {
                window.GameApp.examSystem.appointOfficial(official.id, dept.key);
                this.showPopup(`${official.name} 已任命为${dept.name}尚书！`, 'success');
                this.scene.restart();
            });
        });
    }

    renderAppointedOfficialsStatus() {
        const examSys = window.GameApp.examSystem;
        const bonus = examSys.getMonthlyBonus();
        
        this.add.text(400, 460, '「当前官员属性加成（每月）」', {
            font: 'bold 16px Arial', fill: '#FFD700'
        }).setOrigin(0.5);

        const bonusText = [];
        if (bonus.treasury > 0) bonusText.push(`国库+${bonus.treasury}`);
        if (bonus.militarySpeed > 0) bonusText.push(`军力+${bonus.militarySpeed}`);
        if (bonusText.length === 0) bonusText.push('暂无加成');

        this.add.text(400, 485, bonusText.join('  |  '), {
            font: '14px Arial', fill: '#aaffaa'
        }).setOrigin(0.5);
    }

    renderHistory() {
        const examSys = window.GameApp.examSystem;

        this.add.text(400, 145, '「科举史册」', {
            font: 'bold 18px Arial', fill: '#FFD700'
        }).setOrigin(0.5);

        if (examSys.examHistory.length === 0) {
            this.add.text(400, 280, '暂无科举记录', {
                font: '18px Arial', fill: '#888'
            }).setOrigin(0.5);
            return;
        }

        const gradeColors = {
            '状元': '#FFD700',
            '榜眼': '#C0C0C0',
            '探花': '#CD7F32',
            '落第': '#888888'
        };

        examSys.examHistory.slice(0, 12).forEach((record, i) => {
            const y = 175 + i * 32;
            const color = gradeColors[record.grade] || '#888';

            this.add.text(100, y, `${record.year}年${record.month}月`, {
                font: '14px Arial', fill: '#aaa'
            }).setOrigin(0, 0.5);

            this.add.text(220, y, record.level, {
                font: '14px Arial', fill: '#aaddff'
            }).setOrigin(0, 0.5);

            this.add.text(320, y, record.name, {
                font: 'bold 14px Arial', fill: '#fff'
            }).setOrigin(0, 0.5);

            this.add.text(450, y, record.grade, {
                font: 'bold 14px Arial', fill: color
            }).setOrigin(0, 0.5);
        });
    }

    advanceToNextMonth() {
        window.GameData.nextMonth();
        window.GameApp.examSystem.advanceMonth();

        const income = 30 + Math.floor(window.GameData.militaryPower * 0.2);
        window.GameData.treasury += income;

        this.scene.get('HUDScene').updateHUD();

        const over = window.GameData.checkGameOver();
        if (over) {
            this.scene.stop('HUDScene');
            this.scene.start('GameOverScene', { reason: over });
            return;
        }

        this.scene.restart();
    }

    showPopup(msg, type = 'info') {
        const colors = {
            success: 0x2d6a4f,
            error: 0x6b2d2d,
            info: 0x2d4a6b
        };

        const panel = this.add.graphics();
        panel.fillStyle(colors[type], 0.95);
        panel.fillRoundedRect(200, 250, 400, 100, 10);

        const txt = this.add.text(400, 285, msg, {
            font: '16px Arial', fill: '#fff',
            wordWrap: { width: 360 }, align: 'center'
        }).setOrigin(0.5);

        const close = this.add.text(400, 320, '[ 确定 ]', {
            font: '16px Arial', fill: '#FFD700'
        }).setOrigin(0.5).setInteractive();

        close.on('pointerdown', () => {
            panel.destroy();
            txt.destroy();
            close.destroy();
        });
    }
}
