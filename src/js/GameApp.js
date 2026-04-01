class GameAppData {
    constructor() {
        this.reset();
    }

    reset() {
        this.treasury = 500;
        this.publicSentiment = 50;
        this.militaryPower = 50;
        this.prestige = 20;
        this.health = 100;
        this.year = 1;
        this.month = 1;

        this.haremAffection = {
            queen: 30,
            consort: 10
        };
    }

    getTreasury() { return this.treasury; }
    getMilitaryPower() { return this.militaryPower; }
    getPrestige() { return this.prestige; }
    getPublicSentiment() { return this.publicSentiment; }
    getYear() { return this.year; }
    getMonth() { return this.month; }

    nextMonth() {
        this.month++;
        if (this.month > 12) {
            this.month = 1;
            this.year++;
        }
    }

    checkGameOver() {
        if (this.treasury < 0) return "国库亏空，军队哗变，你被叛军拉下皇位！";
        if (this.publicSentiment < 0) return "民怨沸腾，各地农民起义，天庭倾覆！";
        if (this.health <= 0) return "终日劳累，染病暴毙，驾崩于寝宫中。";
        return null; // 继续游戏
    }
}

class GameApp {
    constructor() {
        this.gameData = new GameAppData();
        this.examSystem = new ExamSystem();
        this.scenes = {};
    }

    getScene(sceneKey) {
        return this.scenes[sceneKey];
    }

    registerScene(sceneKey, sceneInstance) {
        this.scenes[sceneKey] = sceneInstance;
    }

    reset() {
        this.gameData.reset();
        this.examSystem.reset();
    }
}

window.GameData = new GameAppData();
window.GameApp = new GameApp();
