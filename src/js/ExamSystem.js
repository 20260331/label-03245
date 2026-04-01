class ExamSystem {
    constructor() {
        this.reset();
    }

    reset() {
        this.currentExamLevel = 0;
        this.examMonthCounter = 0;
        this.examinees = [];
        this.reserveOfficials = [];
        this.appointedOfficials = {
            hubu: null,
            bingbu: null,
            gongbu: null
        };
        this.examHistory = [];
        this.examLevels = ['乡试', '会试', '殿试'];
        this.grades = ['状元', '榜眼', '探花', '落第'];
        this.gradeBonus = {
            '状元': { hubu: 1.5, bingbu: 1.5, gongbu: 1.5 },
            '榜眼': { hubu: 1.3, bingbu: 1.3, gongbu: 1.3 },
            '探花': { hubu: 1.15, bingbu: 1.15, gongbu: 1.15 }
        };
    }

    generateExaminees() {
        const count = Phaser.Math.Between(3, 5);
        this.examinees = [];
        const surnames = ['李', '王', '张', '刘', '陈', '杨', '赵', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡'];
        const names = ['文渊', '武略', '明德', '弘毅', '思齐', '景贤', '书翰', '墨卿', '子昂', '伯驹', '叔达', '仲卿'];

        for (let i = 0; i < count; i++) {
            const fullName = Phaser.Utils.Array.GetRandom(surnames) + Phaser.Utils.Array.GetRandom(names);
            this.examinees.push({
                id: Date.now() + i,
                name: fullName,
                military: Phaser.Math.Between(30, 90),
                prestige: Phaser.Math.Between(30, 90),
                cost: Phaser.Math.Between(50, 100)
            });
        }
        return this.examinees;
    }

    selectExaminee(examineeId) {
        const examinee = this.examinees.find(e => e.id === examineeId);
        if (!examinee) return null;
        if (window.GameData.treasury < examinee.cost) return null;

        window.GameData.treasury -= examinee.cost;
        return examinee;
    }

    calculateExamResult(examinee) {
        const baseScore = examinee.military * 0.6 + examinee.prestige * 0.4;
        const luck = Phaser.Math.Between(-15, 25);
        const finalScore = baseScore + luck;

        if (finalScore >= 140) return '状元';
        if (finalScore >= 110) return '榜眼';
        if (finalScore >= 85) return '探花';
        return '落第';
    }

    conductExam(examinee) {
        const grade = this.calculateExamResult(examinee);
        const levelName = this.examLevels[this.currentExamLevel];
        
        const record = {
            year: window.GameData.year,
            month: window.GameData.month,
            level: levelName,
            name: examinee.name,
            grade: grade
        };
        this.examHistory.unshift(record);

        if (grade !== '落第') {
            this.reserveOfficials.push({
                ...examinee,
                grade: grade,
                examLevel: levelName
            });
        }

        this.examMonthCounter = 0;
        if (grade !== '落第' && this.currentExamLevel < 2) {
            this.currentExamLevel++;
        }

        return record;
    }

    appointOfficial(officialId, department) {
        const official = this.reserveOfficials.find(o => o.id === officialId);
        if (!official) return false;

        if (this.appointedOfficials[department]) {
            this.reserveOfficials.push(this.appointedOfficials[department]);
        }

        this.appointedOfficials[department] = official;
        this.reserveOfficials = this.reserveOfficials.filter(o => o.id !== officialId);
        return true;
    }

    getMonthlyBonus() {
        const bonus = {
            treasury: 0,
            militarySpeed: 0,
            buildEfficiency: 0
        };

        if (this.appointedOfficials.hubu) {
            const grade = this.appointedOfficials.hubu.grade;
            bonus.treasury = Math.floor(20 * this.gradeBonus[grade].hubu);
        }

        if (this.appointedOfficials.bingbu) {
            const grade = this.appointedOfficials.bingbu.grade;
            bonus.militarySpeed = Math.floor(3 * this.gradeBonus[grade].bingbu);
        }

        if (this.appointedOfficials.gongbu) {
            const grade = this.appointedOfficials.gongbu.grade;
            bonus.buildEfficiency = this.gradeBonus[grade].gongbu;
        }

        return bonus;
    }

    checkExamAvailable() {
        return this.examMonthCounter >= 3;
    }

    advanceMonth() {
        this.examMonthCounter++;
        const bonus = this.getMonthlyBonus();
        
        if (bonus.treasury > 0) {
            window.GameData.treasury += bonus.treasury;
        }
        if (bonus.militarySpeed > 0) {
            window.GameData.militaryPower += bonus.militarySpeed;
        }
    }

    canTakeExam() {
        return this.checkExamAvailable() && this.examinees.length > 0;
    }
}

window.ExamSystem = ExamSystem;
