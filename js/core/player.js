var FACING_TO_UP = 1, FACING_TO_DOWN = 2, FACING_TO_LEFT = 3, FACING_TO_RIGHT = 4;

var Player = function(env, x, y) {
    this.x = x;
    this.y = y;
    this.env = env;
    this.speed = this.env.height;
    this.direction = FACING_TO_DOWN;
    this.score = 0;
    this.arrow = 10;
    this.lives = 1;

    // حذفنا hasHelper وأبقينا فقط العباءة
    this.hasCloak = false;
    
    this.markAsVisible = function(){
        this.env.visible[this.getPosI()][this.getPosJ()] = 1;
    }

    this.kill = function(keys) {
        var deadWumpus = null;
        if (keys.space) {
            if (this.arrow == 0) return false;
            this.arrow--;
            keys.space= false;
            var pos = null;
            if(this.direction == FACING_TO_UP) pos = {i:this.getPosI(), j:this.getPosJ()-1};
            if(this.direction == FACING_TO_DOWN) pos = {i:this.getPosI(), j:this.getPosJ()+1};
            if(this.direction == FACING_TO_LEFT) pos = {i:this.getPosI()-1, j:this.getPosJ()};
            if(this.direction == FACING_TO_RIGHT) pos = {i:this.getPosI()+1, j:this.getPosJ()};
            deadWumpus = this.env.get(this.env.wumpus, pos.i, pos.j);
            if (deadWumpus) resources.play("arrow"); else resources.play("error");
        }
        return deadWumpus;
    };

    this.capture = function(keys) {
        var capturedGold = null;
        if (keys.enter) {
            keys.enter = false;
            capturedGold = this.env.get(this.env.golds, this.getPosI(), this.getPosJ());
        }
        return capturedGold;
    };
    
    this.captureItem = function(list) { return this.env.get(list, this.getPosI(), this.getPosJ()); };

    this.update = function(keys) {
        var prevX = this.x, prevY = this.y;
        if (keys.up) {
            if(this.direction == FACING_TO_UP && this.y > 0) { this.y -= this.speed; resources.play("move"); }
            else this.direction = FACING_TO_UP;
        } else if (keys.down) {
            if(this.direction == FACING_TO_DOWN && this.y+this.speed < this.env.j*this.env.height) { this.y += this.speed; resources.play("move"); }
            else this.direction = FACING_TO_DOWN;
        } else if (keys.left) {
            if(this.direction == FACING_TO_LEFT && this.x > 0) { this.x -= this.speed; resources.play("move"); }
            else this.direction = FACING_TO_LEFT;
        } else if (keys.right) {
            if(this.direction == FACING_TO_RIGHT && this.x+this.speed < this.env.i*this.env.width) { this.x += this.speed; resources.play("move"); }
            else this.direction = FACING_TO_RIGHT;
        }
        this.markAsVisible();
        keys.up = keys.down = keys.left = keys.right = false;
        return (prevX != this.x || prevY != this.y) ? true : false;
    };

    this.getPosI = function(){ return Math.floor(this.x / this.env.width); };
    this.getPosJ = function(y){ return Math.floor(this.y / this.env.height); };

    this.draw = function(ctx) {
        if (this.hasCloak) ctx.globalAlpha = 0.5;
        
        var imgKey = 'facing_to_down';
        if(this.direction == FACING_TO_UP) imgKey = 'facing_to_up';
        else if(this.direction == FACING_TO_LEFT) imgKey = 'facing_to_left';
        else if(this.direction == FACING_TO_RIGHT) imgKey = 'facing_to_right';
        
        ctx.drawImage(resources.images[imgKey], this.x, this.y, this.env.width, this.env.height);
        
        ctx.globalAlpha = 1.0;
    };
};