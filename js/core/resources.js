var Resources = function() {
    this.images = {
        'facing_to_up': 'img/player_facing_to_up.png',
        'facing_to_down': 'img/player_facing_to_down.png',
        'facing_to_left': 'img/player_facing_to_left.png',
        'facing_to_right': 'img/player_facing_to_right.png',
        'wall': 'img/floor.png',
        'floor': 'img/floor_1.png',
        'hole': 'img/hole.png',
        'wumpus': 'img/wumpus.png',
        'gold': 'img/gold.png',
        'floor_gold': 'img/floor_gold.png',
        'heart': 'img/heart.png',
        'scroll': 'img/scroll.png',
        'shop': 'img/shop.png',
        'cement': 'img/cement.png', // الصورة الجديدة
        'binoculars': 'img/binoculars.png',
        'cloak': 'img/cloak.png'
    };
    // (باقي الكود كما هو، فقط تأكد من وجود صورة cement)
    
    this.sounds = {
        'win': 'audio/win.wav',
        'game-over': 'audio/game-over.wav',
        'arrow': 'audio/arrow.wav',
        'error': 'audio/error.mp3',
        'move': 'audio/bump.wav',
        'gold': 'audio/coin.wav',
        'theme': 'audio/background.mp3'
    };

    this.load = function() {
        var promises = [];
        for (var key in this.images) promises.push(this.loadImage(key, this.images[key]));
        for (var key in this.sounds) promises.push(this.loadSound(key, this.sounds[key]));
        return Promise.all(promises);
    };

    this.loadImage = function(key, url) {
        return new Promise((resolve) => {
            var image = new Image();
            image.src = url;
            image.onload = () => resolve(image);
            image.onerror = () => { console.warn("Missing: " + url); resolve(image); };
            this.images[key] = image;
        });
    };

    this.loadSound = function(key, url) {
        return new Promise((resolve) => {
            var sound = new Howl({ src: [url] });
            this.sounds[key] = sound;
            sound.on('loaderror', () => resolve(sound));
            resolve(sound);
        });
    };

    this.play = function(key, loop = false) {
        if(this.sounds[key] && this.sounds[key].state() === 'loaded') {
            this.sounds[key].loop(loop);
            this.sounds[key].play();
        }
    };
    this.stop = function(key) { if(this.sounds[key]) this.sounds[key].stop(); };
};
var resources = new Resources();