var Environment = function(i, j, width, height) {
    this.i = i;
    this.j = j;
    this.width = width;
    this.height = height;
    this.removeWalls = false;
    this.visible = [];
    this.holes = [];
    this.wumpus = [];
    this.golds = [];
    this.hearts = [];
    this.scrolls = [];
    this.shops = [];

    this.level = {};

    this.restart = function(){
        this.visible = this.getMatrix(this.i, this.j);
        this.visible[0][0] = 1;

        this.golds = ArrayUtils.copy(this.level.golds);
        this.holes = ArrayUtils.copy(this.level.holes);
        this.wumpus = ArrayUtils.copy(this.level.wumpus);
        
        // توزيع العناصر عشوائياً بشكل بسيط وآمن
        this.hearts = [[Math.floor(Math.random() * this.i), Math.floor(Math.random() * this.j)]];
        this.scrolls = [[Math.floor(Math.random() * this.i), Math.floor(Math.random() * this.j)]];

        // وضع المتجر دائماً في المربع (1, 0) بجانب اللاعب لتجده فوراً
        this.shops = [[1, 0]]; 
        this.visible[1][0] = 1; // كشف مكانه
    };

    this.randomInitialization = function(){
        this.level = RandomUtils.getRandomLevel(this.i, this.j);
        this.restart();
    };

    this.getMatrix = function(maxI, maxJ, initialValue){
        var initialValue = initialValue || 0;
        var matrix = new Array(maxI);
        for (var i = 0; i < maxI; i++) {
            matrix[i] = new Array(maxJ);
            for(var j = 0; j < maxJ; j++) matrix[i][j] = initialValue;
        }
        return matrix;
    };

    this.removeWumpus = function(deadWumpus){
        this.visible[deadWumpus[0]][deadWumpus[1]] = 1
        this.wumpus = ArrayUtils.removeByValues(this.wumpus, [deadWumpus]);
    };
    this.removeGold = function(gold){ this.golds = ArrayUtils.removeByValues(this.golds, [gold]); };
    this.removeHeart = function(item){ this.hearts = ArrayUtils.removeByValues(this.hearts, [item]); };
    this.removeScroll = function(item){ this.scrolls = ArrayUtils.removeByValues(this.scrolls, [item]); };

    this.contains = function(array, i, j){ return this.get(array, i, j) != false; }
    this.get = function(array, i, j){ return ArrayUtils.search(array, [i, j]); }

    this.hasAWumpus = function(player){
        for (let i = 0; i < this.wumpus.length; i++) if (this.wumpus[i][0] == player.getPosI() && this.wumpus[i][1] == player.getPosJ()) return true;
        return false;
    };

    this.hasAHole = function(player){
        for (let i = 0; i < this.holes.length; i++) if (this.holes[i][0] == player.getPosI() && this.holes[i][1] == player.getPosJ()) return true;
        return false;
    };

    this.draw = function(ctx) {
        const breeze = $.i18n("breeze") || "Breeze";
        const stench = $.i18n("stench") || "Stench";

        for(var i = 0; i < this.i; i++) for(var j = 0; j < this.j; j++) ctx.drawImage(resources.images['floor'], i*this.width, j*this.height, this.width, this.height);

        // رسم العناصر
        for (let i = 0; i < this.holes.length; i++) {
            const h = this.holes[i];
            ctx.drawImage(resources.images['hole'], h[0]*this.width, h[1]*this.height, this.width, this.height);
            this.drawText(ctx, breeze, h[0], h[1]+1, 3); this.drawText(ctx, breeze, h[0], h[1]-1, 3);
            this.drawText(ctx, breeze, h[0]+1, h[1], 3); this.drawText(ctx, breeze, h[0]-1, h[1], 3);
        }
        for (let i = 0; i < this.wumpus.length; i++) {
            const w = this.wumpus[i];
            ctx.drawImage(resources.images['wumpus'], w[0]*this.width, w[1]*this.height, this.width, this.height);
            this.drawText(ctx, stench, w[0], w[1]+1, 14); this.drawText(ctx, stench, w[0], w[1]-1, 14);
            this.drawText(ctx, stench, w[0]+1, w[1], 14); this.drawText(ctx, stench, w[0]-1, w[1], 14);
        }
        for (let i = 0; i < this.hearts.length; i++) ctx.drawImage(resources.images['heart'], this.hearts[i][0]*this.width, this.hearts[i][1]*this.height, this.width, this.height);
        for (let i = 0; i < this.scrolls.length; i++) ctx.drawImage(resources.images['scroll'], this.scrolls[i][0]*this.width, this.scrolls[i][1]*this.height, this.width, this.height);
        for (let i = 0; i < this.golds.length; i++) {
            ctx.drawImage(resources.images['floor_gold'], this.golds[i][0]*this.width, this.golds[i][1]*this.height, this.width, this.height);
            ctx.drawImage(resources.images['gold'], this.golds[i][0]*this.width, this.golds[i][1]*this.height, this.width, this.height);
        }

        // رسم المتجر
        for (let i = 0; i < this.shops.length; i++) {
            const s = this.shops[i];
            ctx.drawImage(resources.images['shop'], s[0]*this.width, s[1]*this.height, this.width, this.height);
            ctx.font="bold 12px Arial"; ctx.fillStyle = 'yellow';
            ctx.fillText("SHOP", s[0]*this.width + 10, s[1]*this.height + 50);
        }

        // الظلام
        for(var i = 0; i < this.i; i++) for(var j = 0; j < this.j; j++) {
            if(this.visible[i][j] == 0 && !this.removeWalls) ctx.drawImage(resources.images['wall'], i*this.width, j*this.height, this.width, this.height);
        }
        // الخطوط
        for (let i = 1; i < this.i; i++) this.drawLine(ctx, i*this.width, 0, i*this.height, this.j*this.width);
        for (let j = 1; j < this.j; j++) this.drawLine(ctx, 0, j*this.height, this.i*this.width, j*this.height);
    };

    this.drawText = function(ctx, text, i, j, offset){
        ctx.font="12px Verdana"; ctx.fillStyle = 'white'; ctx.textBaseline = "hanging"; ctx.fillText(text, i*this.width+2, j*this.height+offset);
    }
    this.drawLine = function(ctx, x0, y0, x1, y1){
        ctx.strokeStyle = 'gray'; ctx.lineWidth = 1.0; ctx.moveTo(x0+0.5, y0+0.5); ctx.lineTo(x1+0.5, y1+0.5); ctx.stroke();
    }
    this.randomInitialization();
};