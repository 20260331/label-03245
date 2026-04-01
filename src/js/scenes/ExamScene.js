class ExamScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ExamScene' });
        this.currentTab = 0;
    }

    create() {
        this.add.image(400, 300, 'throne_room').setDisplaySize(800, 600);
        this.add.rectangle(400, 300, 800, 600, 0x000000, 0.5);

        this.add.text(400, 40, '「科举考试」', {
            font: 'bold 34px serif', fill: '#FFD700',
            stroke: '#5a0000', strokeThickness: 4
        }).setOrigin(0.5);

        const examData = window.ExamSystem.getExamData();
        if (examData.monthsUntilNextExam <= 0 && examData.currentCandidates.length === 0) {
            window.ExamSystem.generateCandidates();
        }

        this.createTabs();
        this.createContent();
        this.createBackButton();
    }

    createTabs() {
        const tabs = ['考生', '官员', '历史'];
        tabs.forEach((tab, i) => {
            const x = 200 + i * 200;
            const bg = this.add.graphics();
            bg.fillStyle(i === this.currentTab ? 0x6b3a2a : 0x3a3a3a, 0.9);
            bg.fillRoundedRect(x - 80, 75, 160, 40, 8);

            const label = this.add.text(x, 95, tab, {
                font: 'bold 18px Arial', fill: '#fff'
            }).setOrigin(0.5);

            bg.setInteractive(new Phaser.Geom.Rectangle(x - 80, 75, 160, 40), Phaser.Geom.Rectangle.Contains);
            bg.on('pointerdown', () => {
                this.currentTab = i;
                this.refreshContent();
            });
        });
    }

    createContent() {
        this.contentContainer = this.add.container(0, 0);
        this.refreshContent();
    }

    refreshContent() {
        this.contentContainer.removeAll(true);
        if (this.currentTab === 0) {
            this.renderCandidates();
        } else if (this.currentTab === 1) {
            this.renderOfficials();
        } else {
            this.renderHistory();
        }
    }

    renderCandidates() {
        const examData = window.ExamSystem.getExamData();
        const candidates = examData.currentCandidates;

        if (examData.monthsUntilNextExam > 0 && candidates.length === 0) {
            this.contentContainer.add(this.add.text(400, 300, `距离下次${window.ExamSystem.examLevels[examData.currentExamLevel]}还有 ${examData.monthsUntilNextExam} 个月`, {
                font: '20px Arial', fill: '#ffe8b0', align: 'center'
            }).setOrigin(0.5));
        } else if (candidates.length > 0) {
            this.contentContainer.add(this.add.text(400, 140, `当前考试：${window.ExamSystem.examLevels[examData.currentExamLevel]}`, {
                font: 'bold 20px Arial', fill: '#FFD700'
            }).setOrigin(0.5));

            candidates.forEach((candidate, i) => {
                const y = 190 + i * 70;
                this.renderCandidateCard(candidate, y);
            });
        }
    }

    renderCandidateCard(candidate, y) {
        const bg = this.add.graphics();
        bg.fillStyle(0x2a2a2a, 0.9);
        bg.fillRoundedRect(100, y, 600, 60, 10);

        this.contentContainer.add(bg);

        this.contentContainer.add(this.add.text(130, y + 15, candidate.name, {
            font: 'bold 20px Arial', fill: '#FFD700'
        }));

        this.contentContainer.add(this.add.text(130, y + 38, `才学: ${candidate.talent}  运气: ${candidate.luck}`, {
            font: '16px Arial', fill: '#aaa'
        }));

        const btnBg = this.add.graphics();
        btnBg.fillStyle(0x2d6a4f, 0.9);
        btnBg.fillRoundedRect(600, y + 12, 80, 36, 6);

        this.contentContainer.add(btnBg);

        this.contentContainer.add(this.add.text(640, y + 30, '选派', {
            font: 'bold 16px Arial', fill: '#fff'
        }).setOrigin(0.5));

        btnBg.setInteractive(new Phaser.Geom.Rectangle(600, y + 12, 80, 36), Phaser.Geom.Rectangle.Contains);
        btnBg.on('pointerdown', () => this.selectCandidate(candidate.id));
    }

    selectCandidate(candidateId) {
        const result = window.ExamSystem.selectCandidate(candidateId);
        if (result) {
            this.showResultPopup(result);
            this.scene.get('HUDScene').updateHUD();
        }
    }

    showResultPopup(result) {
        const panel = this.add.image(400, 300, 'dialogBg');
        this.contentContainer.add(panel);

        const txt = this.add.text(400, 285, result.message, {
            font: '20px Arial', fill: '#fff', wordWrap: { width: 560 }, align: 'center'
        }).setOrigin(0.5);
        this.contentContainer.add(txt);

        const close = this.add.text(400, 380, '[ 确定 ]', {
            font: '22px Arial', fill: '#FFD700'
        }).setOrigin(0.5).setInteractive();
        this.contentContainer.add(close);

        close.on('pointerdown', () => {
            this.refreshContent();
        });
    }

    renderOfficials() {
        const examData = window.ExamSystem.getExamData();

        this.contentContainer.add(this.add.text(400, 140, '现任官员', {
            font: 'bold 20px Arial', fill: '#FFD700'
        }).setOrigin(0.5));

        const departments = [
            { key: 'hubu', name: '户部', desc: '国库收入加成' },
            { key: 'bingbu', name: '兵部', desc: '军力提升加成' },
            { key: 'gongbu', name: '工部', desc: '建设效率加成' }
        ];

        departments.forEach((dept, i) => {
            const y = 180 + i * 60;
            this.renderDepartment(dept, y);
        });

        this.contentContainer.add(this.add.text(400, 380, '储备官员', {
            font: 'bold 20px Arial', fill: '#FFD700'
        }).setOrigin(0.5));

        if (examData.reserveOfficials.length === 0) {
            this.contentContainer.add(this.add.text(400, 420, '暂无储备官员，请通过科举选拔人才', {
                font: '16px Arial', fill: '#aaa', align: 'center'
            }).setOrigin(0.5));
        } else {
            examData.reserveOfficials.slice(0, 3).forEach((official, i) => {
                const y = 420 + i * 55;
                this.renderReserveOfficial(official, y);
            });
        }
    }

    renderDepartment(dept, y) {
        const examData = window.ExamSystem.getExamData();
        const official = examData.assignedOfficials[dept.key];

        const bg = this.add.graphics();
        bg.fillStyle(0x2a2a2a, 0.9);
        bg.fillRoundedRect(100, y, 600, 50, 10);
        this.contentContainer.add(bg);

        this.contentContainer.add(this.add.text(130, y + 12, `${dept.name} - ${dept.desc}`, {
            font: 'bold 16px Arial', fill: '#FFD700'
        }));

        if (official) {
            const bonus = (window.ExamSystem.getOfficerBonus(dept.key) * 100).toFixed(0);
            this.contentContainer.add(this.add.text(130, y + 32, `${official.name} (${official.rank})  加成+${bonus}%`, {
                font: '14px Arial', fill: '#aaffaa'
            }));
        } else {
            this.contentContainer.add(this.add.text(130, y + 32, '空缺', {
                font: '14px Arial', fill: '#ffaaaa'
            }));
        }
    }

    renderReserveOfficial(official, y) {
        const bg = this.add.graphics();
        bg.fillStyle(0x2a2a2a, 0.9);
        bg.fillRoundedRect(100, y, 600, 48, 8);
        this.contentContainer.add(bg);

        this.contentContainer.add(this.add.text(130, y + 10, `${official.name} - ${official.rank}`, {
            font: 'bold 16px Arial', fill: '#FFD700'
        }));

        this.contentContainer.add(this.add.text(130, y + 28, `才学: ${official.talent}  运气: ${official.luck}`, {
            font: '12px Arial', fill: '#aaa'
        }));

        ['hubu', 'bingbu', 'gongbu'].forEach((dept, i) => {
            const btnX = 420 + i * 70;
            const btnBg = this.add.graphics();
            btnBg.fillStyle(0x4a4a4a, 0.9);
            btnBg.fillRoundedRect(btnX, y + 8, 60, 32, 4);
            this.contentContainer.add(btnBg);

            this.contentContainer.add(this.add.text(btnX + 30, y + 24, window.ExamSystem.getDepartmentName(dept), {
                font: '12px Arial', fill: '#fff'
            }).setOrigin(0.5));

            btnBg.setInteractive(new Phaser.Geom.Rectangle(btnX, y + 8, 60, 32), Phaser.Geom.Rectangle.Contains);
            btnBg.on('pointerdown', () => this.assignOfficial(official.id, dept));
        });
    }

    assignOfficial(officialId, department) {
        const result = window.ExamSystem.assignOfficial(officialId, department);
        if (result.success) {
            this.refreshContent();
        }
    }

    renderHistory() {
        const examData = window.ExamSystem.getExamData();

        if (examData.examHistory.length === 0) {
            this.contentContainer.add(this.add.text(400, 300, '暂无科举记录', {
                font: '20px Arial', fill: '#ffe8b0', align: 'center'
            }).setOrigin(0.5));
            return;
        }

        examData.examHistory.slice(0, 8).forEach((record, i) => {
            const y = 160 + i * 48;
            const bg = this.add.graphics();
            bg.fillStyle(0x2a2a2a, 0.9);
            bg.fillRoundedRect(100, y, 600, 42, 8);
            this.contentContainer.add(bg);

            const resultColor = record.result === '落第' ? '#ff6666' : '#66ff66';
            this.contentContainer.add(this.add.text(130, y + 10, `第${record.year}年${record.month}月 - ${record.level}`, {
                font: '14px Arial', fill: '#aaa'
            }));

            this.contentContainer.add(this.add.text(400, y + 10, record.candidate, {
                font: 'bold 16px Arial', fill: '#FFD700'
            }).setOrigin(0.5));

            this.contentContainer.add(this.add.text(620, y + 10, record.result, {
                font: 'bold 16px Arial', fill: resultColor
            }).setOrigin(1, 0));
        });
    }

    createBackButton() {
        this.add.text(400, 560, '[ 返回 ]', {
            font: '18px Arial', fill: '#cccccc'
        }).setOrigin(0.5).setInteractive()
            .on('pointerover', function () { this.setStyle({ fill: '#fff' }); })
            .on('pointerout', function () { this.setStyle({ fill: '#cccccc' }); })
            .on('pointerdown', () => this.scene.start('MenuScene'));
    }
}
