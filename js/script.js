var canvas, ctx, keys, env, isAlive = true, isFinished = false, player;

window.buyAbility = function(type) {
    if (player.score >= 1000) {
        
        // منطق شراء الإسمنت (ردم الحفر)
        if (type === 'cement') {
            // البحث عن أقرب حفرة
            var nearestHole = getNearest(env.holes);
            if(nearestHole){
                // خصم الذهب فقط إذا وجدنا حفرة لردمها
                player.score -= 1000;
                // حذف الحفرة من المصفوفة
                env.holes = ArrayUtils.removeByValues(env.holes, [nearestHole]);
                // تحديث الرسم لإخفاء الحفرة
                alert("🧱 تمت عملية البناء! تم ردم الحفرة في " + (nearestHole[0]+1) + "," + (nearestHole[1]+1));
                updateUI();
                $("#modal-shop").modal("hide");
            } else {
                alert("👍 لا توجد حفر قريبة منك!");
            }
        } 
        else if (type === 'cloak') { 
            player.score -= 1000;
            player.hasCloak = true; 
            alert("👻 Cloak activated!"); 
            updateUI(); $("#modal-shop").modal("hide");
        } 
        else if (type === 'binoculars') { 
            player.score -= 1000;
            activateBinoculars(); 
            alert("🔭 Binoculars used!"); 
            updateUI(); $("#modal-shop").modal("hide");
        }
        
    } else { alert("❌ Not enough Gold! You need 1000."); }
};

function activateBinoculars() {
    var nearestWumpus = getNearest(env.wumpus);
    var nearestHole = getNearest(env.holes);
    if (nearestWumpus) env.visible[nearestWumpus[0]][nearestWumpus[1]] = 1;
    if (nearestHole) env.visible[nearestHole[0]][nearestHole[1]] = 1;
    setTimeout(function() {
        if (nearestWumpus) env.visible[nearestWumpus[0]][nearestWumpus[1]] = 0;
        if (nearestHole) env.visible[nearestHole[0]][nearestHole[1]] = 0;
        if(env.visible[player.getPosI()]) env.visible[player.getPosI()][player.getPosJ()] = 1;
    }, 5000);
}

function getNearest(items) {
    var minDist = 9999; var nearest = null;
    for(var k=0; k<items.length; k++) {
        var item = items[k];
        var dist = Math.abs(player.getPosI() - item[0]) + Math.abs(player.getPosJ() - item[1]);
        if(dist < minDist) { minDist = dist; nearest = item; }
    }
    return nearest;
}

function restart(){
    // الخريطة 10x6
    if (!env) env = new Environment(10, 6, 64, 64);
    if (isFinished) env = new Environment(10, 6, 64, 64);
    else env.restart();

    player = new Player(env, 0, 0);
    player.score = 2000; 

    $("#modal-win").modal("hide");
    $("#modal-game-over").modal("hide");
    $("#modal-shop").modal("hide");
    
    // إعادة زر الجدران لوضعه الطبيعي
    $('#btn-remove-walls').prop('checked', false);
    env.removeWalls = false;

    resources.play("theme", false);
    isAlive = true; isFinished = false;
    updateUI(); animate();
}

function resizeCanvas(){
    canvas.width = env.width * env.i;
    canvas.height = env.height * env.j;
    $(".card-game").width(canvas.width);
    $(".card-game .card-content").height(canvas.height);
}

function onKeydown(e) { keys.onKeyDown(e); animate(); };

function update(){
    if (player.update(keys)) {}

    // المتجر
    var shopLocation = env.get(env.shops, player.getPosI(), player.getPosJ());
    if (shopLocation && !$("#modal-shop").hasClass('show')) {
        $("#modal-shop").modal("show");
    }

    // العناصر
    var heartItem = player.captureItem(env.hearts);
    if(heartItem){ player.lives++; env.removeHeart(heartItem); alert("❤️ Heart +1"); }
    
    var scrollItem = player.captureItem(env.scrolls);
    if(scrollItem){ env.removeScroll(scrollItem); if(env.holes.length > 0) alert("📜 Hole at " + (env.holes[0][0]+1) + "," + (env.holes[0][1]+1)); }

    var deadWumpus = player.kill(keys);
    if (deadWumpus) { player.score += 1000; env.removeWumpus(deadWumpus); }
    
    var capturedGold = player.capture(keys);
    if (capturedGold) { player.score += 1000; env.removeGold(capturedGold); resources.play("gold"); if (env.golds.length == 0) isFinished = true; }

    // الموت والقدرات
    if(env.hasAHole(player)){ isAlive = false; }
    
    if(env.hasAWumpus(player)){
        if (player.hasCloak) { 
            console.log("Ghost Mode"); 
        }
        else if(player.lives > 1){
            player.lives--; alert("💔 Heart Lost!");
            var wumpusPos = env.get(env.wumpus, player.getPosI(), player.getPosJ());
            if(wumpusPos) env.removeWumpus(wumpusPos);
        } else { isAlive = false; }
    }
    
    updateUI();
    if(!isAlive) displayGameOver();
    if(isFinished) displayCongratulations();
}

function updateUI() {
    $("#score").html(player.score); $("#arrow").html(player.arrow); $("#lives").html(player.lives); $("#gold-ui").html(player.score);
    var abilitiesHtml = "";
    if(player.hasCloak) abilitiesHtml += "👻 ";
    $("#abilities-ui").html(abilitiesHtml);
}

function displayGameOver(){ $("#modal-game-over").modal("show"); resources.play("game-over", false); resources.stop("theme"); }
function displayCongratulations(){ $("#modal-win").modal("show"); resources.play("win", false); resources.stop("theme"); }
function draw(){ ctx.clearRect(0, 0, canvas.width, canvas.height); if (env) env.draw(ctx); if (player) player.draw(ctx); }
function animate(){ update(); draw(); }
function getCurrentVolume(){ return localStorage.getItem("wws-volume") || 0.1; }
function changeVolumeTo(level){ Howler.volume(level); localStorage.setItem("wws-volume", level); }
function getCurrentLanguage(){ return localStorage.getItem("wws-locale") || 'en_us'; }
function changeLanguageTo(locale){ 
    $.i18n().locale = locale; $('body').i18n(); 
    localStorage.setItem("wws-locale", locale); draw(); 
}

$(function(){
    canvas = document.getElementById("canvas"); ctx = canvas.getContext("2d"); keys = new Keys();
    $.i18n({ locale: getCurrentLanguage() });
    $.i18n().load( { en_us: 'i18n/en_us.json' }).done( function() { changeLanguageTo($.i18n().locale); });
    
    $(".btn-restart").click(function(){ restart(); });

    // تفعيل زر إزالة الجدران
    $('#btn-remove-walls').change(function() {
        if(env) {
            env.removeWalls = this.checked;
            $(this).blur();
            animate();
        }
    });
    
    resources.load().then(() => {
        resources.play("theme", false);
        restart(); resizeCanvas();
        window.addEventListener("keydown", onKeydown, false); animate();
    })
});