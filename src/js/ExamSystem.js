class ExamSystem {
    constructor() {
        this.reset();
    }

    reset() {
        this.currentExamLevel = 0;
        this.nextExamMonth = 3;
        this.examHistory = [];
        this.reserveOfficials = [];
        this.currentCandidates = [];
        this.departments = {
            hubu: null,
            bingbu: null,
            gongbu: null
        };
        this.generateCandidates();
    }

    getExamLevelName() {
        const names = ['乡试', '会试', '殿试'];
        return names[this.currentExamLevel] || '殿试';
    }

    generateCandidates() {
        const count = Phaser.Math.Between(3, 5);
        const surnames = ['张', '李', '王', '刘', '陈', '杨', '赵', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡'];
        const names = ['文渊', '武略', '明德', '致远', '弘毅', '思齐', '景行', '浩然', '子昂', '伯温', '仲达', '孔明'];

        this.currentCandidates = [];
        for (let i = 0; i < count; i++) {
            this.currentCandidates.push({
                id: Date.now() + i,
                name: Phaser.Utils.Array.GetRandom(surnames) + Phaser.Utils.Array.GetRandom(names),
                military: Phaser.Math.Between(10, 50),
                prestige: Phaser.Math.Between(10, 50),
                cost: Phaser.Math.Between(50, 100)
            });
        }
    }

    selectCandidate(candidate) {
        if (window.GameData.treasury < candidate.cost) {
            return { success: false, message: '国库银两不足！' };
        }

        window.GameData.treasury -= candidate.cost;
        const result = this.calculateExamResult(candidate);
        
        this.examHistory.unshift({
            year: window.GameData.year,
            month: window.GameData.month,
            level: this.getExamLevelName(),
            candidate: candidate.name,
            result: result.rank
        });

        if (result.rank !== '落第') {
            this.reserveOfficials.push({
                ...candidate,
                rank: result.rank,
                abilityBonus: result.bonus
            });
        }

        this.advanceExamCycle();
        return {
            success: true,
            message: `${candidate.name}参加${this.getExamLevelName()}，结果：${result.rank}`,
            rank: result.rank
        };
    }

    calculateExamResult(candidate) {
        const totalScore = candidate.military + candidate.prestige + window.GameData.prestige;
        const rand = Math.random() * 100;

        if (rand + totalScore * 0.8 > 85) {
            return { rank: '状元', bonus: 15 };
        } else if (rand + totalScore * 0.8 > 70) {
            return { rank: '榜眼', bonus: 10 };
        } else if (rand + totalScore * 0.8 > 55) {
            return { rank: '探花', bonus: 5 };
        }
        return { rank: '落第', bonus: 0 };
    }

    advanceExamCycle() {
        this.currentExamLevel = (this.currentExamLevel + 1) % 3;
        this.nextExamMonth = window.GameData.month + 3;
        this.generateCandidates();
    }

    checkExamAvailable() {
        return window.GameData.month >= this.nextExamMonth;
    }

    appointOfficial(official, department) {
        if (this.departments[department]) {
            this.reserveOfficials.push(this.departments[department]);
        }

        this.departments[department] = official;
        const idx = this.reserveOfficials.findIndex(o => o.id === official.id);
        if (idx !== -1) {
            this.reserveOfficials.splice(idx, 1);
        }

        return { success: true, message: `${official.name}已任命为${this.getDepartmentName(department)}主官` };
    }

    getDepartmentName(dept) {
        const names = { hubu: '户部', bingbu: '兵部', gongbu: '工部' };
        return names[dept];
    }

    calculateMonthlyBonuses() {
        const bonuses = { treasury: 0, military: 0, construction: 0 };

        if (this.departments.hubu) {
            bonuses.treasury = 10 + this.departments.hubu.abilityBonus;
        }
        if (this.departments.bingbu) {
            bonuses.military = 2 + Math.floor(this.departments.bingbu.abilityBonus / 3);
        }
        if (this.departments.gongbu) {
            bonuses.construction = this.departments.gongbu.abilityBonus;
        }

        return bonuses;
    }

    applyMonthlyBonuses() {
        const bonuses = this.calculateMonthlyBonuses();
        window.GameData.treasury += bonuses.treasury;
        window.GameData.militaryPower += bonuses.military;
    }
}

window.ExamSystem = new ExamSystem();
