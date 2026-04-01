class ExamSystem {
    constructor() {
        this.surnames = ['李', '王', '张', '刘', '陈', '杨', '赵', '黄', '周', '吴', '徐', '孙', '胡', '朱', '高', '林'];
        this.names = ['文', '武', '德', '才', '忠', '孝', '仁', '义', '礼', '智', '信', '贤', '良', '正', '直', '明', '亮', '辉', '煌', '荣'];
        this.examLevels = ['乡试', '会试', '殿试'];
    }

    getExamData() {
        return window.GameData.examSystem;
    }

    generateCandidates() {
        const count = 3 + Math.floor(Math.random() * 3);
        const candidates = [];
        for (let i = 0; i < count; i++) {
            const surname = Phaser.Utils.Array.GetRandom(this.surnames);
            const name = Phaser.Utils.Array.GetRandom(this.names) + Phaser.Utils.Array.GetRandom(this.names);
            candidates.push({
                id: Date.now() + i,
                name: surname + name,
                talent: 30 + Math.floor(Math.random() * 70),
                luck: 30 + Math.floor(Math.random() * 70)
            });
        }
        this.getExamData().currentCandidates = candidates;
        return candidates;
    }

    selectCandidate(candidateId) {
        const examData = this.getExamData();
        const candidate = examData.currentCandidates.find(c => c.id === candidateId);
        if (!candidate) return null;

        const cost = 50 + Math.floor(Math.random() * 51);
        if (window.GameData.treasury < cost) {
            return { success: false, message: '国库经费不足！' };
        }

        window.GameData.treasury -= cost;
        return this.conductExam(candidate);
    }

    conductExam(candidate) {
        const examData = this.getExamData();
        const militaryPower = window.GameData.militaryPower;
        const prestige = window.GameData.prestige;

        const baseScore = candidate.talent + candidate.luck;
        const bonusScore = (militaryPower * 0.3) + (prestige * 0.5);
        const totalScore = baseScore + bonusScore;

        let result;
        const random = Math.random() * 100;
        if (totalScore > 150 && random < 30) {
            result = '状元';
        } else if (totalScore > 120 && random < 50) {
            result = '榜眼';
        } else if (totalScore > 90 && random < 70) {
            result = '探花';
        } else {
            result = '落第';
        }

        if (result !== '落第') {
            examData.reserveOfficials.push({
                ...candidate,
                rank: result,
                examLevel: this.examLevels[examData.currentExamLevel],
                year: window.GameData.year,
                month: window.GameData.month
            });
        }

        examData.examHistory.unshift({
            candidate: candidate.name,
            result,
            level: this.examLevels[examData.currentExamLevel],
            year: window.GameData.year,
            month: window.GameData.month
        });

        examData.currentExamLevel = (examData.currentExamLevel + 1) % 3;
        examData.monthsUntilNextExam = 3;
        examData.currentCandidates = [];

        return {
            success: true,
            candidate,
            result,
            message: `考生 ${candidate.name} 参加${this.examLevels[(examData.currentExamLevel + 2) % 3]}，结果：${result}`
        };
    }

    assignOfficial(officialId, department) {
        const examData = this.getExamData();
        const officialIndex = examData.reserveOfficials.findIndex(o => o.id === officialId);
        if (officialIndex === -1) return { success: false, message: '官员不存在！' };

        const official = examData.reserveOfficials.splice(officialIndex, 1)[0];
        if (examData.assignedOfficials[department]) {
            examData.reserveOfficials.push(examData.assignedOfficials[department]);
        }
        examData.assignedOfficials[department] = official;

        return { success: true, message: `${official.name} 已任命为${this.getDepartmentName(department)}主官` };
    }

    getDepartmentName(department) {
        const names = { hubu: '户部', bingbu: '兵部', gongbu: '工部' };
        return names[department] || department;
    }

    getOfficerBonus(department) {
        const examData = this.getExamData();
        const official = examData.assignedOfficials[department];
        if (!official) return 0;
        const bonusMap = { '状元': 0.3, '榜眼': 0.2, '探花': 0.1 };
        return bonusMap[official.rank] || 0;
    }

    advanceMonth() {
        const examData = this.getExamData();
        examData.monthsUntilNextExam--;

        if (examData.monthsUntilNextExam <= 0 && examData.currentCandidates.length === 0) {
            this.generateCandidates();
        }

        const hubuBonus = this.getOfficerBonus('hubu');
        const bingbuBonus = this.getOfficerBonus('bingbu');

        return { hubuBonus, bingbuBonus };
    }
}

window.ExamSystem = new ExamSystem();
