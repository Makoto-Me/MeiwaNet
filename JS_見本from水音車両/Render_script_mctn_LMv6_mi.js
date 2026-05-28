var renderClass = "jp.ngt.rtm.render.VehiclePartsRenderer";
importPackage(Packages.org.lwjgl.opengl);
importPackage(Packages.jp.ngt.rtm.render);
importPackage(Packages.jp.ngt.ngtlib.math);
importPackage(Packages.jp.ngt.rtm)
importPackage(Packages.jp.ngt.rtm.entity.train.util);
importPackage(Packages.jp.ngt.ngtlib.renderer);

//データ保存処理(グローバル関数)
var LocalData = new java.util.HashMap();

//##### オブジェクト定義 ####################
function init(par1, par2)
{
	//車体
	body = renderer.registerParts(new Parts("light", "alpha", "cab", "cable", "cabpanel", "coupler", "door", "exterior", "face", "hood", "in_car_equipment", "in_car_equipment_mx", "Interior", "lambord", "panta", "roofeq", "skirt", "step", "through_door", "UF1", "UF2", "window"));
	Back_Cab = renderer.registerParts(new Parts(""));	//両運転台車の後方運転台はここ
	alpha = renderer.registerParts(new Parts("alpha","window"));
	alpha_shine = renderer.registerParts(new Parts(""));

	//貫通扉系
	F_TopDoor = [];
	F_CabDoor = [];
	F_SunShade = [];
	F_TopDoor[0] = renderer.registerParts(new Parts(""));
	F_TopDoor[1] = renderer.registerParts(new Parts(""));
	F_CabDoor[0] = renderer.registerParts(new Parts(""));	//「ワンマンカー」機能を使うときはここに運賃箱等展開時
	F_CabDoor[1] = renderer.registerParts(new Parts(""));	//「ワンマンカー」機能を使うときはここに運賃箱等格納時
	F_SunShade[0] = renderer.registerParts(new Parts(""));	//日よけ格納
	F_SunShade[1] = renderer.registerParts(new Parts(""));	//日よけ展開

	B_TopDoor = [];
	B_CabDoor = [];
	B_SunShade = [];
	B_TopDoor[0] = renderer.registerParts(new Parts(""));
	B_TopDoor[1] = renderer.registerParts(new Parts(""));
	B_CabDoor[0] = renderer.registerParts(new Parts(""));	//「ワンマンカー」機能を使うときはここに運賃箱等展開時
	B_CabDoor[1] = renderer.registerParts(new Parts(""));	//「ワンマンカー」機能を使うときはここに運賃箱等格納時
	B_SunShade[0] = renderer.registerParts(new Parts(""));
	B_SunShade[1] = renderer.registerParts(new Parts(""));

	//ライト
	LightFH = [];
	LightFT = [];
	LightFE = [];
	LightFE1 = [];
	LightFE2 = [];
	LightFE3 = [];

	LightFH[0] = renderer.registerParts(new Parts("Hlight_f_F"));
	LightFH[1] = renderer.registerParts(new Parts("Hlight_t_F"));
	LightFT[0] = renderer.registerParts(new Parts("Tlight_f_F"));
	LightFT[1] = renderer.registerParts(new Parts("Tlight_t_F"));
	LightFE[0] = renderer.registerParts(new Parts("Elight_f_LF1"));
	LightFE[1] = renderer.registerParts(new Parts("Elight_t_LF1"));
	LightFE1[0] = renderer.registerParts(new Parts("Elight_f_LF2"));
	LightFE1[1] = renderer.registerParts(new Parts("Elight_t_LF2"));
	LightFE2[0] = renderer.registerParts(new Parts("Elight_f_RF1"));
	LightFE2[1] = renderer.registerParts(new Parts("Elight_t_RF1"));
	LightFE3[0] = renderer.registerParts(new Parts("Elight_f_RF2"));
	LightFE3[1] = renderer.registerParts(new Parts("Elight_t_RF2"));
	
	LightBH = [];
	LightBT = [];
	LightBE = [];

	LightBH[0] = renderer.registerParts(new Parts("Hlight_f_B"));
	LightBH[1] = renderer.registerParts(new Parts("Hlight_t_B"));
	LightBT[0] = renderer.registerParts(new Parts("Tlight_f_B"));
	LightBT[1] = renderer.registerParts(new Parts("Tlight_t_B"));
	LightBE[0] = renderer.registerParts(new Parts(""));
	LightBE[1] = renderer.registerParts(new Parts(""));

	//ドア
	door_LF = renderer.registerParts(new Parts("doorFL"));
	door_RF = renderer.registerParts(new Parts("doorFR"));
	door_LB = renderer.registerParts(new Parts("doorBL"));
	door_RB = renderer.registerParts(new Parts("doorBR"));

	//ドア半透明
	door_LFa = renderer.registerParts(new Parts("doorFL1"));
	door_RFa = renderer.registerParts(new Parts("doorFR1"));
	door_LBa = renderer.registerParts(new Parts("doorBL1"));
	door_RBa = renderer.registerParts(new Parts("doorBR1"));

	//車側灯
	doorLa_R = [];
	doorLa_L = [];
	doorLa_R[0] = renderer.registerParts(new Parts("doorLa_f_R"));	
	doorLa_R[1] = renderer.registerParts(new Parts("doorLa_t_R"));	
	doorLa_L[0] = renderer.registerParts(new Parts("doorLa_f_L"));	
	doorLa_L[1] = renderer.registerParts(new Parts("doorLa_t_L"));	

	//運転台
	L_Dir = [];
	L_Thr = [];
	L_Dir[0] = renderer.registerParts(new Parts("F"));
	L_Dir[1] = renderer.registerParts(new Parts("M"));
	L_Dir[2] = renderer.registerParts(new Parts("B"));
	L_Thr[8] = renderer.registerParts(new Parts("N"));
	L_Thr[7] = renderer.registerParts(new Parts("B1"));
	L_Thr[6] = renderer.registerParts(new Parts("B2"));
	L_Thr[5] = renderer.registerParts(new Parts("B3"));
	L_Thr[4] = renderer.registerParts(new Parts("B4"));
	L_Thr[3] = renderer.registerParts(new Parts("B5"));
	L_Thr[2] = renderer.registerParts(new Parts("B6"));
	L_Thr[1] = renderer.registerParts(new Parts("B7"));
	L_Thr[0] = renderer.registerParts(new Parts("EB"));
	L_Thr[9] = renderer.registerParts(new Parts("P1"));
	L_Thr[10] = renderer.registerParts(new Parts("P2"));
	L_Thr[11] = renderer.registerParts(new Parts("P3"));
	L_Thr[12] = renderer.registerParts(new Parts("P4"));
	L_Thr[13] = renderer.registerParts(new Parts("P5"));

	//椅子
	seat_cross_A1 = renderer.registerParts(new Parts(""));		//基部
	seat_cross_A2 = renderer.registerParts(new Parts(""));		//背もたれ

	//種別幕(ひーさん制作オブジェクト定義)
	r_type = [];
	r_dest = [];
	r_type2 = [];
	r_dest2 = [];
	op_num = [];
	for (var i = 0; i < 128; i++) {
		var objName_type = "s_tA" + i;
		var objName_dest = "s_dA" + i;
		var objName_Btype = "s_tB" + i;
		var objName_Bdest = "s_dB" + i;
		var objName_op_num = "op_n" + i;
		r_type[i] = renderer.registerParts(new Parts(objName_type));
		r_dest[i] = renderer.registerParts(new Parts(objName_dest));
		r_type2[i] = renderer.registerParts(new Parts(objName_Btype));
		r_dest2[i] = renderer.registerParts(new Parts(objName_Bdest));
		op_num[i] = renderer.registerParts(new Parts(objName_op_num));
	}

	//乗客
	passenger = [];	
	passenger[0] = renderer.registerParts(new Parts(""));			//乗客なし
	passenger[1] = renderer.registerParts(new Parts(""));			//乗客少なめ
	passenger[2] = renderer.registerParts(new Parts(""));			//乗客多め

	//ワイパー
	Wiper_R = renderer.registerParts(new Parts(""));
	Wiper_R1 = renderer.registerParts(new Parts(""));
	Wiper_R2 = renderer.registerParts(new Parts(""));
	Wiper_L = renderer.registerParts(new Parts(""));
	Wiper_L1 = renderer.registerParts(new Parts(""));
	Wiper_L2 = renderer.registerParts(new Parts(""));

	//パンタ
	pantabase = renderer.registerParts(new Parts("panta_AB1", "panta_AB2", "panta_A1", "panta_A2", "panta_B1", "panta_B2", "panta_C1", "panta_C2", "panta_D1", "panta_D2"));
	pantaA11 = renderer.registerParts(new Parts("panta_A1_1"));
	pantaA12 = renderer.registerParts(new Parts("panta_A1_2"));
	pantaA13 = renderer.registerParts(new Parts("panta_A1_3"));
	pantaA14 = renderer.registerParts(new Parts("panta_A1_4"));
	pantaA15 = renderer.registerParts(new Parts("panta_A1_5"));
	pantaA21 = renderer.registerParts(new Parts("panta_A2_1"));
	pantaA22 = renderer.registerParts(new Parts("panta_A2_2"));
	pantaA23 = renderer.registerParts(new Parts("panta_A2_3"));
	pantaA24 = renderer.registerParts(new Parts("panta_A2_4"));
	pantaA25 = renderer.registerParts(new Parts("panta_A2_5"));
	pantaB11 = renderer.registerParts(new Parts("panta_B1_1"));
	pantaB12 = renderer.registerParts(new Parts("panta_B1_2"));
	pantaB13 = renderer.registerParts(new Parts("panta_B1_3"));
	pantaB14 = renderer.registerParts(new Parts("panta_B1_4"));
	pantaB15 = renderer.registerParts(new Parts("panta_B1_5"));
	pantaB21 = renderer.registerParts(new Parts("panta_B2_1"));
	pantaB22 = renderer.registerParts(new Parts("panta_B2_2"));
	pantaB23 = renderer.registerParts(new Parts("panta_B2_3"));
	pantaB24 = renderer.registerParts(new Parts("panta_B2_4"));
	pantaB25 = renderer.registerParts(new Parts("panta_B2_5"));
	pantaC11 = renderer.registerParts(new Parts("panta_C1_1"));
	pantaC12 = renderer.registerParts(new Parts("panta_C1_2"));
	pantaC13 = renderer.registerParts(new Parts("panta_C1_3"));
	pantaC14 = renderer.registerParts(new Parts("panta_C1_4"));
	pantaC15 = renderer.registerParts(new Parts("panta_C1_5"));
	pantaC21 = renderer.registerParts(new Parts("panta_C2_1"));
	pantaC22 = renderer.registerParts(new Parts("panta_C2_2"));
	pantaC23 = renderer.registerParts(new Parts("panta_C2_3"));
	pantaC24 = renderer.registerParts(new Parts("panta_C2_4"));
	pantaC25 = renderer.registerParts(new Parts("panta_C2_5"));
	pantaD11 = renderer.registerParts(new Parts("panta_D1_1"));
	pantaD12 = renderer.registerParts(new Parts("panta_D1_2"));
	pantaD13 = renderer.registerParts(new Parts("panta_D1_3"));
	pantaD14 = renderer.registerParts(new Parts("panta_D1_4"));
	pantaD15 = renderer.registerParts(new Parts("panta_D1_5"));
	pantaD21 = renderer.registerParts(new Parts("panta_D2_1"));
	pantaD22 = renderer.registerParts(new Parts("panta_D2_2"));
	pantaD23 = renderer.registerParts(new Parts("panta_D2_3"));
	pantaD24 = renderer.registerParts(new Parts("panta_D2_4"));
	pantaD25 = renderer.registerParts(new Parts("panta_D2_5"));
}


function MCVersionChecker() {
    var version = RTMCore.VERSION;
    if (version.indexOf("1.7.10") >= 0) return "1.7.10";
    else if (version.indexOf("2.0") >= 0) return "1.8.9";
    else if (version.indexOf("2.1") >= 0) return "1.9.4";
    else if (version.indexOf("2.2") >= 0) return "1.10.2";
    else if (version.indexOf("2.4") >= 0) return "1.12.2";
    else return "unknown";
}

var isKaizPatch = RTMCore.VERSION.indexOf("KaizPatch") !== -1;


//##### ドア稼働アニメーション ####################
function door_move(status, oc){
  
	var door_moverate = 0;

	//ここより下に移動目標の式を書く

	if(oc == 1){
		if(status < 0.90){
			if(status < 0.45){	door_moverate = 95/40.5 * status * status;}
			else{			door_moverate = -95/40.5 * (status - 0.9) * (status - 0.9) + 0.95;}
		}else if(status > 0.95){	door_moverate = status;}
		else{				door_moverate = 0.95;}
	}else{
		if(status < 0.05){		door_moverate = status;}
		else if(status > 0.10){
			if(status < 0.55){	door_moverate = 95/40.5 * (status - 0.1) * (status - 0.1) + 0.05;}
			else{			door_moverate = -95/40.5 * (status - 1.0) * (status - 1.0) + 1.00;}
		}else{				door_moverate = 0.05;}
	}

	//ここより上に移動目標の式を書くe

	if(status == 0)door_moverate = 0;
	if(status == 1)door_moverate = 1;
	return door_moverate;
	
	//以下おまけ(移動目標の式)
	/*
	★RTMデフォ(シグモイド関数)
	door_moverate = renderer.sigmoid( status );
	*/
	/*
	★滑らかに動き始めて滑らかに止まる(2次関数2個くっつけた)
	if(status < 0.5){	door_moverate = 2 * status * status;}
	else{			door_moverate = -2 * (status - 1) * (status - 1) + 1;}
	*/
	/*
	★止まる前にいったん止まる(雑)
	if(oc == 1){
		if(status < 9.5/11){	door_moverate = status * 11/10;}
		else if(status > 0.95){	door_moverate = status;}
		else{			door_moverate = 0.95;}
	}else{
		if(status < 0.05){		door_moverate = status;}
		else if(status > 1.5/11){	door_moverate = status * 11/10 - 1/10;}
		else{				door_moverate = 0.05;}
	}
	*/
	/*
	★止まる前にいったん止まる(長い方は二次関数でいい感じに)
	if(oc == 1){
		if(status < 0.90){
			if(status < 0.45){	door_moverate = 95/40.5 * status * status;}
			else{			door_moverate = -95/40.5 * (status - 0.9) * (status - 0.9) + 0.95;}
		}else if(status > 0.95){	door_moverate = status;}
		else{				door_moverate = 0.95;}
	}else{
		if(status < 0.05){		door_moverate = status;}
		else if(status > 0.10){
			if(status < 0.55){	door_moverate = 95/40.5 * (status - 0.1) * (status - 0.1) + 0.05;}
			else{			door_moverate = -95/40.5 * (status - 1.0) * (status - 1.0) + 1.00;}
		}else{				door_moverate = 0.05;}
	}
	*/
}


//##### render ####################
function render(entity, pass, par3)
{
	//データ保存処理の初期化
	//Entityをキーにしてるので競合を起こさない(setData/getDataのビットシフトより確実性が高い)
	//必ず一番最初に実行されるように書く
	var data = LocalData.get(entity) || {};
	LocalData.put(entity, data);


	/* 特殊発光Ver6							 */
	/*「XXX_light0」: いらない							 */
	/*「XXX_light1」: 前照灯・急行灯・尾灯・客室・メーターパネル・貫通扉乗務員室側 */
	/*「XXX_light2」: 前照灯・急行灯・尾灯・乗務員室・貫通扉車外側	*/

	/*カスタムボタン設定				 
	"customButtons": [
		["Light_On","Light_Switching","Light_Off"],	//前照灯(前)
		["ExLight_Auto","ExLight_Off","ExLight_On"],	//種別灯(前)
		["Door_Enabled","Door_Disabled"],	//締切
		["L1_On", "L1_Off"],	//種別灯(前)
		["L2_On", "L2_Off"],	//種別灯(前)
		["R1_On", "R1_Off"],	//種別灯(前)
		["R2_On", "R2_Off"],	//種別灯(前)
		["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", " "],	//運番
		["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", " "],	//運番
		["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", " "]	//運番
	],
*/

	//数値設定
	var doorMove = 0.63, //ドア開閉距離(m)
		pantaDistanceF = 7.0, //前パンタ中心の前後位置(m)
		pantaDistanceR = -7.0, //後パンタ中心の前後位置(m)
		YpantaOfsetF = 0.0, //前パンタの上下移動量(m)
		YpantaOfsetR = 0.0, //後パンタの上下移動量(m)
		pantaType = "W51", //パンタ高(Normal:標準-格納 / W51:W51-格納 / Compatible:標準-W51)
		seetType = "Conversion", //座席タイプ(Conversion:転換クロス / Rotation:回転クロス / Long:ロング)
		customButton = 10, //カスタムボタンの個数
		isOneManCar = false, //ワンマンカーとして実装するか
		useBord = false,  //サボを使うか
		AutoExL_8 = []; //急行灯を自動点灯させる幕番号
		AutoExL_9 = [2,3,4,5,6,7,8,11]; //急行灯を自動点灯させるアナウンス番号



	//操作情報取得
	var st = [];
	var version = MCVersionChecker();
	for (var i = 0; i < 12; i++) {
		if(entity != null){
			if(version == "1.7.10" || version == "1.8.9" || version == "1.9.4"){
			   st[i]  = entity.getTrainStateData(i);
			}else{
			   st[i]  = entity.getVehicleState(TrainState.getStateType(i)); 
			}
		}else{
			st[i] = 0;
		}
	}

	var cb = [];
	for (var j = 0; j < customButton; j++) {
		if(entity != null){ 
			if(isKaizPatch == true || version == "1.12.2" || version == "1.10.2"){
				var cb_title = "Button" + j;
				cb[j] = entity.getResourceState().getDataMap().getInt(cb_title);
			}else{
				cb[j] = 0;
			}
		}else{
			cb[j] = 0;
		}
	}

	//特殊発光v6スクリプトカスタムボタン整理(内部処理は共通化したいのでここで値を入れ替える)
	cb[10] = cb[3];
	cb[11] = cb[4];
	cb[12] = cb[5];
	cb[13] = cb[6];
	cb[14] = cb[7];
	cb[15] = cb[8];
	cb[16] = cb[9];
	cb[4] = cb[2];

	cb[2] = 0;
	cb[3] = 0;
	cb[5] = 0;
	cb[6] = 0;
	cb[7] = 0;
	cb[8] = 0;
	cb[9] = 0;
	

	var tick = 0;
	if(entity != null){
		tick = renderer.getTick(entity);
	}

	if(version == "1.7.10" && isKaizPatch == false){
		cb[3] = Connected_Train(entity, 0);
		cb[9] = Connected_Train(entity, 1);
	}

	GL11.glPushMatrix();
		render_panta(entity, pantaDistanceF, pantaDistanceR, YpantaOfsetF, YpantaOfsetR, pantaType);
		render_light(entity, pass, st, cb, AutoExL_8, AutoExL_9);
		render_body(entity, pass, st, cb, doorMove, isOneManCar, useBord, seetType);
	GL11.glPopMatrix();

	//## Tick処理 ##
	shouldUpdateTick(entity, pass, st[11]);
}

//##### 連結状況取得 ####################
function Connected_Train(entity, dir){
	var isConnect = 0;
	if(entity != null){
		if(entity.getConnectedTrain(dir) != null) isConnect = 1;
	}
	return isConnect;
}

//##### render_車体 ####################
function render_body(entity, pass, st, cb, doorMove, isOneManCar, useBord, seetType){

	var ssF = 0;
	if(cb[3] == 2)ssF = 1;
	var ssB = 0;
	if(cb[9] == 2)ssB = 1;

	cb[3] = Math.floor(cb[3]);
	if(cb[3] > 1)cb[3] = 0;
	cb[5] = Math.floor(cb[5]);
	cb[9] = Math.floor(cb[9]);
	if(cb[9] > 1)cb[9] = 0;

	var st1 = Math.floor(st[1]) + 8;
	var st10 = Math.floor(st[10]);

	var version = MCVersionChecker();

	var cdIf = cb[3];
	if(isOneManCar == true && st[10] == 1) cdIf = 1;
	if(isOneManCar == true && st[0] == 1) cdIf = 1;
	
	var cdIb = cb[9];
	if(isOneManCar == true && st[10] == 1) cdIb = 1;
	if(isOneManCar == true && st[0] == 0) cdIb = 1;

	var doorMoveL = 0.0,
		doorMoveR = 0.0,
		door_Cut = 1 - Math.floor(cb[4]);
	
	if(entity != null){
		doorMoveL = entity.doorMoveL / 60 ;
		doorMoveR = entity.doorMoveR / 60 ;
	}
	
	var dMLst = 0;
	if(st[4] == 2 || st[4] == 3) dMLst = 1;
	var dMRst = 0;
	if(st[4] == 1 || st[4] == 3) dMRst = 1;
	
	doorMoveL = door_move(doorMoveL, dMLst)* doorMove * door_Cut;
	doorMoveR = door_move(doorMoveR, dMRst)* doorMove * door_Cut;

	if(pass == 0){ //通常描画

		GL11.glPushMatrix();
			body.render(renderer);
			passenger[cb[5]].render(renderer);
			Back_Cab.render(renderer);

			L_Dir[st10].render(renderer);
			L_Thr[st1].render(renderer);

			F_TopDoor[cb[3]].render(renderer);
			F_CabDoor[cdIf].render(renderer);
			F_SunShade[ssF].render(renderer);

			B_TopDoor[cb[9]].render(renderer);
			B_CabDoor[cdIb].render(renderer);
			B_SunShade[ssB].render(renderer);

			if(doorMoveR == 0) doorLa_R[0].render(renderer);
			if(doorMoveL == 0) doorLa_L[0].render(renderer);

			
			render_door(entity, pass, st, cb, doorMoveL, doorMoveR);

			render_sign(entity, pass, st, cb, useBord, false);

		GL11.glPopMatrix();
	}

	if(pass == 2){}//Light0テクスチャ描画(前照灯オフ時のみ描画される)

	if(st[11] != 2){
		if(pass == 3){ //Light1テクスチャ描画
		
			GL11.glPushMatrix();
			if(st[5] == 2){
				body.render(renderer);
				passenger[cb[5]].render(renderer);
				render_door(entity, pass, st, cb, doorMoveL, doorMoveR);

				L_Dir[st10].render(renderer);
				L_Thr[st1].render(renderer);

				if(st[0] == 0 && st[10] == 0){ }else{
					F_TopDoor[cb[3]].render(renderer);
				}
				F_CabDoor[cdIf].render(renderer);
				F_SunShade[ssF].render(renderer);
			}
			GL11.glPopMatrix();
			
		}

		if(pass == 4){ //Light2テクスチャ描画
				
			GL11.glPushMatrix();
			if(st[5] == 2){
				if(st[0] == 0 && st[10] == 0){ }else{
					if(cb[3]==1) F_TopDoor[cb[3]].render(renderer);
					body.render(renderer);
					F_CabDoor[cdIf].render(renderer);
					F_SunShade[ssF].render(renderer);

					L_Dir[st10].render(renderer);
					L_Thr[st1].render(renderer);

				}
			}
			GL11.glPopMatrix();

		}
	}

	if(pass == 1){ //半透明描画
		GL11.glPushMatrix();
			if(version != "1.7.10"){Packages.jp.ngt.ngtlib.renderer.GLHelper.setBrightness(entity ? entity.func_70070_b() : 0);}
				alpha.render(renderer);
				if(st[5] != 2){
					alpha_shine.render(renderer);
					F_SunShade[ssF].render(renderer);
				}else{
					if(st[0] == 0 && st[10] == 0) F_SunShade[ssF].render(renderer);
				}
				render_door(entity, pass, st, cb, doorMoveL, doorMoveR);
		GL11.glPopMatrix();
	}

	if(st[11] != 2){//強制発光
		if(pass < 2){
			GL11.glPushMatrix();
				GLHelper.disableLighting();
				GLHelper.setLightmapMaxBrightness();

					if(doorMoveR != 0) doorLa_R[1].render(renderer);
					if(doorMoveL != 0) doorLa_L[1].render(renderer);
		
					if(st[11] != 2) render_sign(entity, pass, st, cb, useBord, true);

					if(st[5] == 2){
						alpha_shine.render(renderer);

						if(st[0] == 0 && st[10] == 0){ }else{
							if(pass == 1) F_SunShade[ssF].render(renderer);
						}
					}

				GL11.glColor4f(1.0, 1.0, 1.0, 1.0);
				if(version=="1.7.10") GLHelper.setBrightness(entity ? entity.func_70070_b(0) : 0);
				else GLHelper.setBrightness(entity ? entity.func_70070_b() : 0);
				GLHelper.enableLighting();
			GL11.glPopMatrix();
		}
	}
}

//##### render_ライト ####################
function render_light(entity, pass, st, cb, AutoExL_8, AutoExL_9){

	if(pass == 1) return; 

	var fHI = 0;
	var fTI = 0;
	var fEI = 0;

	var cb10r = 1 - Math.floor(cb[10]);
	var cb11r = 1 - Math.floor(cb[11]);
	var cb12r = 1 - Math.floor(cb[12]);
	var cb13r = 1 - Math.floor(cb[13]);

	var bHI = 0;
	var bTI = 0;
	var bEI = 0;

	var cb1 = 0;
	var cb7 = 0;

	if(cb[1] == 0){
		if(AutoExL_8.indexOf(Math.floor(st[8])) != -1) cb1 = 1;
		if(AutoExL_9.indexOf(Math.floor(st[9])) != -1) cb1 = 1;
	}else{
		cb1 = Math.floor(cb[1]) - 1;
	}

	if(cb[7] == 0){
		if(AutoExL_8.indexOf(Math.floor(st[8])) != -1) cb7 = 1;
		if(AutoExL_9.indexOf(Math.floor(st[9])) != -1) cb7 = 1;
	}else{
		cb7 = Math.floor(cb[7]) - 1;
	}
	
	
	if(st [11] != 2){
		if(st[5] != 0){
			if(cb[3] != 1){
				if(st[0] == 0){
					if(cb[0] != 2)fHI = 1;
					if(cb[0] == 1)fTI = 1;
					fEI = cb1;
				}else{
					if(cb[0] != 2)fTI = 1;
				}
			}
			if(cb[9] != 1){
				if(st[0] == 1){
					if(cb[6] != 2)bHI = 1;
					if(cb[6] == 1)bTI = 1;
					bEI = cb7;
				}else{
					if(cb[6] != 2)bTI = 1;
				}
			} 
		}
	}

	GL11.glPushMatrix();
		LightFH[fHI].render(renderer);
		LightFT[fTI].render(renderer);
		LightFE[fEI * cb10r].render(renderer);
		LightFE1[fEI * cb11r].render(renderer);
		LightFE2[fEI * cb12r].render(renderer);
		LightFE3[fEI * cb13r].render(renderer);
	GL11.glPopMatrix();
	
}

//##### render_ドア ####################
function render_door(entity, pass, st, cb, doorMoveL, doorMoveR){

	if(pass == 1){

		GL11.glPushMatrix();
			GL11.glTranslatef(0.0, 0.0, doorMoveL);
			door_LFa.render(renderer);
		GL11.glPopMatrix();
		
		GL11.glPushMatrix();
			GL11.glTranslatef(0.0, 0.0, -doorMoveL);
			door_LBa.render(renderer);
		GL11.glPopMatrix();
		
		GL11.glPushMatrix();
			GL11.glTranslatef(0.0, 0.0, doorMoveR);
			door_RFa.render(renderer);
		GL11.glPopMatrix();
		
		GL11.glPushMatrix();
			GL11.glTranslatef(0.0, 0.0, -doorMoveR);
			door_RBa.render(renderer);
		GL11.glPopMatrix();

	}else{

		GL11.glPushMatrix();
			GL11.glTranslatef(0.0, 0.0, doorMoveL);
			door_LF.render(renderer);
		GL11.glPopMatrix();
		
		GL11.glPushMatrix();
			GL11.glTranslatef(0.0, 0.0, -doorMoveL);
			door_LB.render(renderer);
		GL11.glPopMatrix();
		
		GL11.glPushMatrix();
			GL11.glTranslatef(0.0, 0.0, doorMoveR);
			door_RF.render(renderer);
		GL11.glPopMatrix();
		
		GL11.glPushMatrix();
			GL11.glTranslatef(0.0, 0.0, -doorMoveR);
			door_RB.render(renderer);
		GL11.glPopMatrix();

	}
}

//##### render_方向幕 ####################
function render_sign(entity, pass, st, cb, useBord, isShine){

	var st8 = Math.floor(st[8]);
	var st9 = Math.floor(st[9]);
	var cb2 = Math.floor(cb[2]);
	var cb3 = Math.floor(cb[3]);
	var cb8 = Math.floor(cb[8]);
	var cb9 = Math.floor(cb[9]);

	var cb14 = Math.floor(cb[14]);
	var cb15 = Math.floor(cb[15]);
	var cb16 = Math.floor(cb[16]);

	var cycle = 3; //1表示あたりの表示時間
	var time = renderer.getSystemTime() % (cycle * 2);

	GL11.glPushMatrix();

		if(useBord == false){
			if(isShine == false && st[11] == 2){
			}else if(isShine == true && st[11] != 2){

				if(time < cycle){
					r_type[st8].render(renderer);
					r_dest[st9].render(renderer);
				}else{
					r_type2[st8].render(renderer);
					r_dest2[st9].render(renderer);
				}

				GL11.glPushMatrix();
					op_num[cb14].render(renderer);
					GL11.glTranslatef(0.06875, 0.0, 0.0);
					op_num[cb15].render(renderer);
					GL11.glTranslatef(0.06875, 0.0, 0.0);
					op_num[cb16].render(renderer);
				GL11.glPopMatrix();
			}
		}
	GL11.glPopMatrix();

}


//##### render_パンタ ####################
function render_panta(entity, pantaDistanceF, pantaDistanceR, YpantaOfsetF, YpantaOfsetR, pantaType){
	
	var pantaState = 0.0,
		pDisF = pantaDistanceF,
		pDisR = pantaDistanceR,
		pHigF = YpantaOfsetF,
		pHigR = YpantaOfsetR;

	try{
		pantaState = entity.pantograph_F / 40;
	}catch(e){}

	var data = LocalData.get(entity);//保存された"データ群"の呼び出し
	var FPantaSt = data.FPantaSt;
	var RPantaSt = data.RPantaSt;

	//たたむのに必要な角度 * FPantaSt + (1 - FPantaSt) * ((1 - pantaState) * デフォ高にする角度 + pantaState * W51高さにする角度),
	var FpAro1 = 33 * FPantaSt + (1 - FPantaSt) * ((1 - pantaState) * 0 + pantaState * 15),
	 	FpAro2 = 63 * FPantaSt + (1 - FPantaSt) * ((1 - pantaState) * 0 + pantaState * 26),
	 	FpBro1 = 27 * FPantaSt + (1 - FPantaSt) * ((1 - pantaState) * 0 + pantaState * 12),
	 	FpBro2 = 66 * FPantaSt + (1 - FPantaSt) * ((1 - pantaState) * 0 + pantaState * 27),
	 	FpCro1 = 29 * FPantaSt + (1 - FPantaSt) * ((1 - pantaState) * 0 + pantaState * 14),
	 	FpCro2 = 59 * FPantaSt + (1 - FPantaSt) * ((1 - pantaState) * 0 + pantaState * 24),
	 	FpCro4 = 60 * FPantaSt + (1 - FPantaSt) * ((1 - pantaState) * 0 + pantaState * 24),
	 	FpCro5 = 66 * FPantaSt + (1 - FPantaSt) * ((1 - pantaState) * 0 + pantaState * 28),
		RpAro1 = 33 * RPantaSt + (1 - RPantaSt) * ((1 - pantaState) * 0 + pantaState * 15),
	 	RpAro2 = 63 * RPantaSt + (1 - RPantaSt) * ((1 - pantaState) * 0 + pantaState * 26),
	 	RpBro1 = 27 * RPantaSt + (1 - RPantaSt) * ((1 - pantaState) * 0 + pantaState * 12),
	 	RpBro2 = 66 * RPantaSt + (1 - RPantaSt) * ((1 - pantaState) * 0 + pantaState * 27),
	 	RpCro1 = 29 * RPantaSt + (1 - RPantaSt) * ((1 - pantaState) * 0 + pantaState * 14),
	 	RpCro2 = 59 * RPantaSt + (1 - RPantaSt) * ((1 - pantaState) * 0 + pantaState * 24),
	 	RpCro4 = 60 * RPantaSt + (1 - RPantaSt) * ((1 - pantaState) * 0 + pantaState * 24),
	 	RpCro5 = 66 * RPantaSt + (1 - RPantaSt) * ((1 - pantaState) * 0 + pantaState * 28);
	
	pantabase.render(renderer);
	
	//パンタA1
	GL11.glPushMatrix();
	renderer.rotate(FpAro1, 'X', 0.0, 2.8784 + pHigF, pDisF+0.5224);
	pantaA11.render(renderer);
		renderer.rotate(-FpAro2, 'X', 0.0, 3.6729 + pHigF, pDisF+1.5431);
		pantaA12.render(renderer);
			renderer.rotate(FpAro2-FpAro1, 'X', 0.0, 4.6101 + pHigF, pDisF+0.0935);
			pantaA13.render(renderer);
	GL11.glPopMatrix();
	GL11.glPushMatrix();
	renderer.rotate(-FpAro1, 'X', 0.0, 2.8784 + pHigF, pDisF-0.5224);
	pantaA14.render(renderer);
		renderer.rotate(FpAro2, 'X', 0.0, 3.6729 + pHigF, pDisF-1.5431);
		pantaA15.render(renderer);
	GL11.glPopMatrix();
	
	//パンタA2
	GL11.glPushMatrix();
	renderer.rotate(RpAro1, 'X', 0.0, 2.8784 + pHigR, pDisR+0.5224);
	pantaA21.render(renderer);
		renderer.rotate(-RpAro2, 'X', 0.0, 3.6729 + pHigR, pDisR+1.5431);
		pantaA22.render(renderer);
			renderer.rotate(RpAro2-RpAro1, 'X', 0.0, 4.6101 + pHigR, pDisR+0.0935);
			pantaA23.render(renderer);
	GL11.glPopMatrix();
	GL11.glPushMatrix();
	renderer.rotate(-RpAro1, 'X', 0.0, 2.8784 + pHigR, pDisR-0.5224);
	pantaA24.render(renderer);
		renderer.rotate(RpAro2, 'X', 0.0, 3.6729 + pHigR, pDisR-1.5431);
		pantaA25.render(renderer);
	GL11.glPopMatrix();
	
	//パンタB1
	GL11.glPushMatrix();
	renderer.rotate(FpBro1, 'X', 0.0, 2.8784 + pHigF, pDisF-0.5224);
	pantaB11.render(renderer);
		renderer.rotate(-FpBro2, 'X', 0.0, 3.8526 + pHigF, pDisF+0.93);
		pantaB12.render(renderer);
			renderer.rotate(FpBro2-FpBro1, 'X', 0.0, 4.6227 + pHigF, pDisF+0.0229);
			pantaB13.render(renderer);
	GL11.glPopMatrix();
	GL11.glPushMatrix();
	renderer.rotate(-FpBro1, 'X', 0.0, 2.8784 + pHigF, pDisF+0.5224);
	pantaB14.render(renderer);
		renderer.rotate(FpBro2, 'X', 0.0, 3.8526 + pHigF, pDisF-0.93);
		pantaB15.render(renderer);
	GL11.glPopMatrix();
	
	//パンタB2
	GL11.glPushMatrix();
	renderer.rotate(RpBro1, 'X', 0.0, 2.8784 + pHigR, pDisR-0.5224);
	pantaB21.render(renderer);
		renderer.rotate(-RpBro2, 'X', 0.0, 3.8526 + pHigR, pDisR+0.93);
		pantaB22.render(renderer);
			renderer.rotate(RpBro2-RpBro1, 'X', 0.0, 4.6227 + pHigR, pDisR+0.0229);
			pantaB23.render(renderer);
	GL11.glPopMatrix();
	GL11.glPushMatrix();
	renderer.rotate(-RpBro1, 'X', 0.0, 2.8784 + pHigR, pDisR+0.5224);
	pantaB24.render(renderer);
		renderer.rotate(RpBro2, 'X', 0.0, 3.8526 + pHigR, pDisR-0.93);
		pantaB25.render(renderer);
	GL11.glPopMatrix();
	
	//パンタC1
	GL11.glPushMatrix();
	renderer.rotate(FpCro1, 'X', 0.0, 3.0118 + pHigF, pDisF-0.314);
	pantaC11.render(renderer);
			GL11.glPushMatrix();
			renderer.rotate(-FpCro4, 'X', 0.0, 3.6084 + pHigF, pDisF+0.7523);
			pantaC14.render(renderer);
			GL11.glPopMatrix();
		renderer.rotate(-FpCro2, 'X', 0.0, 3.7151 + pHigF, pDisF+0.8641);
		pantaC12.render(renderer);
			GL11.glPushMatrix();
			renderer.rotate(FpCro2-FpCro1, 'X', 0.0, 4.5998 + pHigF, pDisF-0.6186);
			pantaC13.render(renderer);
			GL11.glPopMatrix();
			renderer.rotate(FpCro5, 'X', 0.0, 3.5258 + pHigF, pDisF+0.9758);
			pantaC15.render(renderer);
	GL11.glPopMatrix();
	
	//パンタC2
	GL11.glPushMatrix();
	renderer.rotate(RpCro1, 'X', 0.0, 3.0118 + pHigR, pDisR-0.314);
	pantaC21.render(renderer);
			GL11.glPushMatrix();
			renderer.rotate(-RpCro4, 'X', 0.0, 3.6084 + pHigR, pDisR+0.7523);
			pantaC24.render(renderer);
			GL11.glPopMatrix();
		renderer.rotate(-RpCro2, 'X', 0.0, 3.7151 + pHigR, pDisR+0.8641);
		pantaC22.render(renderer);
			GL11.glPushMatrix();
			renderer.rotate(RpCro2-RpCro1, 'X', 0.0, 4.5998 + pHigR, pDisR-0.6186);
			pantaC23.render(renderer);
			GL11.glPopMatrix();
			renderer.rotate(RpCro5, 'X', 0.0, 3.5258 + pHigR, pDisR+0.9758);
			pantaC25.render(renderer);
	GL11.glPopMatrix();
	
	//パンタD1
	GL11.glPushMatrix();
	renderer.rotate(-FpCro1, 'X', 0.0, 3.0118 + pHigF, pDisF+0.3140);
	pantaD11.render(renderer);
			GL11.glPushMatrix();
			renderer.rotate(FpCro4, 'X', 0.0, 3.6084 + pHigF, pDisF-0.7523);
			pantaD14.render(renderer);
			GL11.glPopMatrix();
		renderer.rotate(FpCro2, 'X', 0.0, 3.7151 + pHigF, pDisF-0.8641);
		pantaD12.render(renderer);
			GL11.glPushMatrix();
			renderer.rotate(-FpCro2+FpCro1, 'X', 0.0, 4.5998 + pHigF, pDisF+0.6186);
			pantaD13.render(renderer);
			GL11.glPopMatrix();
			renderer.rotate(-FpCro5, 'X', 0.0, 3.5258 + pHigF, pDisF-0.9758);
			pantaD15.render(renderer);
	GL11.glPopMatrix();
	
	//パンタD2
	GL11.glPushMatrix();
	renderer.rotate(-RpCro1, 'X', 0.0, 3.0118 + pHigR, pDisR+0.314);
	pantaD21.render(renderer);
			GL11.glPushMatrix();
			renderer.rotate(RpCro4, 'X', 0.0, 3.6084 + pHigR, pDisR-0.7523);
			pantaD24.render(renderer);
			GL11.glPopMatrix();
		renderer.rotate(RpCro2, 'X', 0.0, 3.7151 + pHigR, pDisR-0.8641);
		pantaD22.render(renderer);
			GL11.glPushMatrix();
			renderer.rotate(-RpCro2+RpCro1, 'X', 0.0, 4.5998 + pHigR, pDisR+0.6186);
			pantaD23.render(renderer);
			GL11.glPopMatrix();
			renderer.rotate(-RpCro5, 'X', 0.0, 3.5258 + pHigR, pDisR-0.9758);
			pantaD25.render(renderer);
	GL11.glPopMatrix();
}


//##### Tick処理 #############################
//Tick処理について:
//Tick処理と描画処理は実行回数が違うため一緒にはできない
//detectTickはスクリプト上で1回のみ実行する必要がある(データ保存の関係で2箇所以上では呼び出せない) → detectTickをshouldUpdateTickに組み込みました
//TileEntityはEntityIdを持たないため、データをスクリプト上の変数に保存する(これは車両などのEntityに応用できます  IDの管理が必要なくなります)

//補完処理について
//補完の変化速度が特に気にならない場合、Tick処理ではなく
function shouldUpdateTick(entity, pass, st11) {
	//-通さない処理-
	if (entity === null) return;
	if (pass !== 0) return;
	if (renderer.currentMatId !== 0) return;//材質でも走査されるため

	//-Tick変化判定(detectTick)-
	var data = LocalData.get(entity);//保存された"データ群"の呼び出し
	var tick = renderer.getTick(entity);
	var prevTick = data.prevTick || 0;//data.○○で呼び出しができる ||の右は初期値
	data.prevTick = tick;
	LocalData.put(entity, data);//データの保存は"データ群"を渡すこと
	if(tick === prevTick) return;

	//### ここからTick処理 ###

	//パンタグラフ状態
	var FPantaSt_pr = data.FPantaSt;
	var RPantaSt_pr = data.RPantaSt;

	switch(st11){
	  case 0:
		var FPantaSt = 0;
		var RPantaSt = 0;
	    break;
	  case 1:
		var FPantaSt = 0;
		var RPantaSt = 1;
	    break;
  	 default:
		var FPantaSt = 1;
		var RPantaSt = 1;
	}

	if(FPantaSt_pr == null)FPantaSt_pr = FPantaSt;
	if(RPantaSt_pr == null)RPantaSt_pr = RPantaSt;

	//誤差による振動防止
	FPantaSt_pr = FPantaSt_pr * 1000;
	FPantaSt_pr = Math.round(FPantaSt_pr);
	FPantaSt_pr = FPantaSt_pr / 1000;

	if(FPantaSt_pr > FPantaSt){
		FPantaSt_pr = FPantaSt_pr - 0.02;
	}else if(FPantaSt_pr < FPantaSt){
		FPantaSt_pr = FPantaSt_pr + 0.02;
	}


	RPantaSt_pr = RPantaSt_pr * 1000;
	RPantaSt_pr = Math.round(RPantaSt_pr);
	RPantaSt_pr = RPantaSt_pr / 1000;

	if(RPantaSt_pr > RPantaSt){
		RPantaSt_pr = RPantaSt_pr - 0.02;
	}else if(RPantaSt_pr < RPantaSt){
		RPantaSt_pr = RPantaSt_pr + 0.02;
	}


	//データ保存
	data.FPantaSt = FPantaSt_pr;
	data.RPantaSt = RPantaSt_pr;
	LocalData.put(entity, data);
}