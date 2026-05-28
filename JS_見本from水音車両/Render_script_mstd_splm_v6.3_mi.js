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
	body = renderer.registerParts(new Parts("sign","side","exterior","Interior","front","in_car_equipment","in_car_equipment_mx","through_door","hood","lambord","roof_eq","cooler","cable","cab","skirt1","skirt2","Uf1","Uf2","light","coupler"));
	Back_Cab = renderer.registerParts(new Parts(""));	//両運転台車の後方運転台はここ
	alpha = renderer.registerParts(new Parts(""));
	alpha_shine = renderer.registerParts(new Parts(""));

	//貫通扉系
	F_TopDoor = [];
	F_CabDoor = [];
	F_SunShade = [];
	F_TopDoor[0] = renderer.registerParts(new Parts("tdoor_c_F", "hood_c_F"));
	F_TopDoor[1] = renderer.registerParts(new Parts("tdoor_o_F", "hood_o_F"));
	F_CabDoor[0] = renderer.registerParts(new Parts("pdoor_c_F"));	//「ワンマンカー」機能を使うときはここに運賃箱等展開時
	F_CabDoor[1] = renderer.registerParts(new Parts("pdoor_o_F"));	//「ワンマンカー」機能を使うときはここに運賃箱等格納時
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
	
	//ここから半透明
	F_TopDoor_al = [];						
	F_CabDoor_al = [];
	F_SunShade_al = [];
	F_TopDoor_al[0] = renderer.registerParts(new Parts(""));
	F_TopDoor_al[1] = renderer.registerParts(new Parts(""));
	F_CabDoor_al[0] = renderer.registerParts(new Parts(""));	//「ワンマンカー」機能を使うときはここに運賃箱等展開時
	F_CabDoor_al[1] = renderer.registerParts(new Parts(""));	//「ワンマンカー」機能を使うときはここに運賃箱等格納時
	F_SunShade_al[0] = renderer.registerParts(new Parts(""));	//日よけ格納
	F_SunShade_al[1] = renderer.registerParts(new Parts(""));	//日よけ展開

	B_TopDoor_al = [];
	B_CabDoor_al = [];
	B_SunShade_al = [];
	B_TopDoor_al[0] = renderer.registerParts(new Parts(""));
	B_TopDoor_al[1] = renderer.registerParts(new Parts(""));
	B_CabDoor_al[0] = renderer.registerParts(new Parts(""));	//「ワンマンカー」機能を使うときはここに運賃箱等展開時
	B_CabDoor_al[1] = renderer.registerParts(new Parts(""));	//「ワンマンカー」機能を使うときはここに運賃箱等格納時
	B_SunShade_al[0] = renderer.registerParts(new Parts(""));
	B_SunShade_al[1] = renderer.registerParts(new Parts(""));
	//ここまで半透明

	//ライト
	useOneSide_swich = false; //入換動力車標識を機関車タイプ(片側点灯)にするか
	dualUseTail = true; //尾灯と急行灯を兼用するか
	useIndividual = true; //急行灯の左右独立制御をするか
				//※尾灯と急行灯を兼用し、急行灯の左右独立制御をする際は、尾灯も左右別モデルにしてください。

	LightFH = [];
	LightFT = [];
	LightFTr = [];
	LightFE = [];
	LightFEr = [];

	LightFH[0] = renderer.registerParts(new Parts("Hlight_f_F"));
	LightFH[1] = renderer.registerParts(new Parts("Hlight_t_F"));
	LightFT[0] = renderer.registerParts(new Parts("Tlight_f_F")); //左右別で光らせたいときは左側のオブジェクト
	LightFT[1] = renderer.registerParts(new Parts("Tlight_t_F"));
	LightFTr[0] = renderer.registerParts(new Parts("Tlight_f_Fr")); //左右別で光らせたいときは右側のオブジェクト
	LightFTr[1] = renderer.registerParts(new Parts("Tlight_t_Fr"));
	LightFE[0] = renderer.registerParts(new Parts("")); //左右別で光らせたいときは左側のオブジェクト
	LightFE[1] = renderer.registerParts(new Parts("Elight_t_F")); //※尾灯と急行灯を兼用するときは LightFE[0] は空白
	LightFEr[0] = renderer.registerParts(new Parts("")); //左右別で光らせたいときは右側のオブジェクト
	LightFEr[1] = renderer.registerParts(new Parts("Elight_t_Fr")); //※尾灯と急行灯を兼用するときは LightFE[0]r は空白
	
	LightBH = [];
	LightBT = [];
	LightBTr = [];
	LightBE = [];
	LightBEr = [];

	LightBH[0] = renderer.registerParts(new Parts("Hlight_f_B"));
	LightBH[1] = renderer.registerParts(new Parts("Hlight_t_B"));
	LightBT[0] = renderer.registerParts(new Parts("Tlight_f_B")); //左右別で光らせたいときは左側のオブジェクト
	LightBT[1] = renderer.registerParts(new Parts("Tlight_t_B"));
	LightBTr[0] = renderer.registerParts(new Parts("")); //左右別で光らせたいときは右側のオブジェクト
	LightBTr[1] = renderer.registerParts(new Parts(""));
	LightBE[0] = renderer.registerParts(new Parts("")); //左右別で光らせたいときは左側のオブジェクト
	LightBE[1] = renderer.registerParts(new Parts("")); //※尾灯と急行灯を兼用するときは LightBE[0] は空白
	LightBEr[0] = renderer.registerParts(new Parts("")); //左右別で光らせたいときは右側のオブジェクト
	LightBEr[1] = renderer.registerParts(new Parts("")); //※尾灯と急行灯を兼用するときは LightBE[0]r は空白

	//ドア
	door_LF = renderer.registerParts(new Parts("doorFL"));
	door_RF = renderer.registerParts(new Parts("doorFR"));
	door_LB = renderer.registerParts(new Parts("doorBL"));
	door_RB = renderer.registerParts(new Parts("doorBR"));

	//ドア半透明
	door_LFa = renderer.registerParts(new Parts(""));
	door_RFa = renderer.registerParts(new Parts(""));
	door_LBa = renderer.registerParts(new Parts(""));
	door_RBa = renderer.registerParts(new Parts(""));

	//車側灯
	doorLa_R = [];
	doorLa_L = [];
	doorLa_R[0] = renderer.registerParts(new Parts("doorLa_f_R"));	
	doorLa_R[1] = renderer.registerParts(new Parts("doorLa_t_R"));	
	doorLa_L[0] = renderer.registerParts(new Parts("doorLa_f_L"));	
	doorLa_L[1] = renderer.registerParts(new Parts("doorLa_t_L"));	

	//椅子※モデル上で座席のxz座標中心をモデル原点に合わせること
	seatA1L = renderer.registerParts(new Parts(""));		//基部
	seatA2L = renderer.registerParts(new Parts(""));		//背もたれ
	seatA1R = renderer.registerParts(new Parts(""));		//基部
	seatA2R = renderer.registerParts(new Parts(""));		//背もたれ

	//車番　00～99までをサポートします。車番はtrainNameの末尾に「#車番下二桁」をつけると反映されます。
		//jsonの例：　"trainName": "org_SPLMv6sam_n1_Tc_#01",
		//	  ：　"trainName": "org_SPLMv6sam_n1_Tc_#15",
		//車両モデルには「carNum[数字]」の名前で車番のオブジェクトを足しておきます。
	carNum = [];
	for (var i = 0; i < 100; i++) {
		var objName_carNum = "carNum" + i;
		carNum[i] = renderer.registerParts(new Parts(objName_carNum));
	}
															  
	//種別幕(ひーさん制作オブジェクト定義)
	r_type = [];
	r_dest = [];
	s_board = [];
	Br_type = [];
	Br_dest = [];
	Bs_board = [];
	Sr_type = [];
	Sr_dest = [];
	for (var i = 0; i < 128; i++) {
		var objName_type = "s_tB" + i;
		var objName_dest = "s_dB" + i;
		var objName_board = "undefinedA" + i;
		var objName_Btype = "undefinedB" + i;
		var objName_Bdest = "undefinedC" + i;
		var objName_Bboard = "undefinedD" + i;
		var objName_Stype = "s_tA" + i;
		var objName_Sdest = "s_dA" + i;
		r_type[i] = renderer.registerParts(new Parts(objName_type));
		r_dest[i] = renderer.registerParts(new Parts(objName_dest));
		s_board[i] = renderer.registerParts(new Parts(objName_board));
		Br_type[i] = renderer.registerParts(new Parts(objName_Btype));
		Br_dest[i] = renderer.registerParts(new Parts(objName_Bdest));
		Bs_board[i] = renderer.registerParts(new Parts(objName_Bboard));
		Sr_type[i] = renderer.registerParts(new Parts(objName_Stype));
		Sr_dest[i] = renderer.registerParts(new Parts(objName_Sdest));
	}

	//乗客
	passenger = [];	
	passenger[0] = renderer.registerParts(new Parts(""));			//乗客なし
	passenger[1] = renderer.registerParts(new Parts(""));			//乗客少なめ
	passenger[2] = renderer.registerParts(new Parts(""));			//乗客多め

	//台車
	isRenderBogie = true; //車体に台車モデルを組み込むか
	isMiddleBogie = false; //中間台車を使うか
	bogieSet = {};
		bogieSet.bd0 = 6.5; //台車間距離(中間台車は車体中央、前後台車は対称位置とする)
		bogieSet.wd0 = 1.05; //軸距÷2(前後台車)
		bogieSet.wd1 = 1.05; //軸距÷2(中間台車)
		bogieSet.wy0 = -0.527; //車輪軸Y座標(前後台車)
		bogieSet.wy1 = -0.527; //車輪軸Y座標(中間台車)
	//台車オブジェクト
	bogieF = renderer.registerParts(new Parts("bogieF")); //前台車
	bogieM = renderer.registerParts(new Parts("bogieM")); //中台車
	bogieB = renderer.registerParts(new Parts("bogieB")); //後台車
	wheelF1 = renderer.registerParts(new Parts("wheelF1")); //車輪
	wheelF2 = renderer.registerParts(new Parts("wheelF2"));
	wheelM1 = renderer.registerParts(new Parts("wheelM1"));
	wheelM2 = renderer.registerParts(new Parts("wheelM2"));
	wheelB1 = renderer.registerParts(new Parts("wheelB1"));
	wheelB2 = renderer.registerParts(new Parts("wheelB2"));

	//車輪から火花
	//火花関連ここから
	isActiveWheelSpark = true; 	//車輪から火花を散らすか※"車体に台車モデルを組み込むか"を必ず true にしてください
					//ここをtrueにした場合及び、関連する機能(火花関連ここから~ここまで)を抜き出して使用する場合、実在形式もしくはそれに準ずると判断する車両への使用を禁止し、当該機能を使用した改造品もそれに準ずること。
	WSFf_r = [];
	WSFf_l = [];
	WSFb_r = [];
	WSFb_l = [];
	WSMf_r = [];
	WSMf_l = [];
	WSMb_r = [];
	WSMb_l = [];
	WSBf_r = [];
	WSBf_l = [];
	WSBb_r = [];
	WSBb_l = [];
	for (var j = 0; j < 3; j++) {
		//前台車
		WSFf_r[j] = renderer.registerParts(new Parts("WSFf_r" + j));	//前進用右
		WSFf_l[j] = renderer.registerParts(new Parts("WSFf_l" + j));	//前進用左
		WSFb_r[j] = renderer.registerParts(new Parts("WSFb_r" + j));	//後進用右
		WSFb_l[j] = renderer.registerParts(new Parts("WSFb_l" + j));	//後進用右

		//中台車
		WSMf_r[j] = renderer.registerParts(new Parts("WSMf_r" + j));	//前進用右
		WSMf_l[j] = renderer.registerParts(new Parts("WSMf_l" + j));	//前進用左
		WSMb_r[j] = renderer.registerParts(new Parts("WSMb_r" + j));	//後進用右
		WSMb_l[j] = renderer.registerParts(new Parts("WSMb_l" + j));	//後進用右

		//後台車
		WSBf_r[j] = renderer.registerParts(new Parts("WSBf_r" + j));	//前進用右
		WSBf_l[j] = renderer.registerParts(new Parts("WSBf_l" + j));	//前進用左
		WSBb_r[j] = renderer.registerParts(new Parts("WSBb_r" + j));	//後進用右
		WSBb_l[j] = renderer.registerParts(new Parts("WSBb_l" + j));	//後進用右
	}
	//火花関連ここまで

	//競争研用制限速度表示器 ※ノッチ段数表示機能は純正ノッチ段数(力行5段/切/減速7段/非常)のみサポート
	useSpeedDisplay = true; //制限速度表示器を使うか
	spD_xx0 = [];	//表示器一の位
	spD_x0x = [];	//表示器十の位
	spD_0xx = [];	//表示器百の位
	for (var k = 0; k < 11; k++) {
		spD_xx0[k] = renderer.registerParts(new Parts("spD_xx" + k));	//前進用右
		spD_x0x[k] = renderer.registerParts(new Parts("spD_x" + k + "x"));	//前進用左
		spD_0xx[k] = renderer.registerParts(new Parts("spD_" + k + "xx"));	//後進用右
	}
		spD_xPx = renderer.registerParts(new Parts("spD_xPx"));
		spD_xbx = renderer.registerParts(new Parts("spD_xbx"));
		spD_xxn = renderer.registerParts(new Parts("spD_xxn"));
		spD_xEb = renderer.registerParts(new Parts("spD_xEB"));
		spD_Err = renderer.registerParts(new Parts("spD_Err"));
		spD_caseF = renderer.registerParts(new Parts("spD_caseF"));	//表示器枠(前方用
		spD_caseB = renderer.registerParts(new Parts("spD_caseB"));	//表示器枠(後方用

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
	//ここまでパンタ
	
	
	//三角関数配列
	if(isRenderBogie){
		sinArray = [];
		for (var i=0; i<6284; i++) {
			sinArray[i] = Math.sin(i/1000);
		}
		cosArray = [];
		for (var i=0; i<6284; i++) {
			cosArray[i] = Math.cos(i/1000);
		}
	}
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


	/* 特殊発光Ver6.3							 */
	/*「XXX_light0」: いらない							 */
	/*「XXX_light1」: 前照灯・急行灯・尾灯・客室・メーターパネル・貫通扉乗務員室側 */
	/*「XXX_light2」: 前照灯・急行灯・尾灯・乗務員室・貫通扉車外側	*/

	/*カスタムボタン設定
		//前照灯(前)
		//種別灯(前)
		//記念系統板(前)
		//貫通路(前)or日よけ
		//締切
		//乗客
		//前照灯(後)
		//種別灯(後)
		//記念系統板(後)
		//貫通路(後)
		//表示器への表示内容
		//火花を散らすか
	 
	"customButtons": [
		["Light_On","Light_Switching","Light_Off","Light_Inversion"],
		["ExLight_Auto","ExLight_Off","ExLight_On_o-o","ExLight_On_o-x","ExLight_On_x-o"],
		["Bord_None","Bord_Training","Bord_No2","Bord_No3","Bord_No4","Bord_No5","Bord_No6","Bord_No7","Bord_No8","Bord_No9","Bord_No10","Bord_No11","Bord_No12","Bord_No13","Bord_No14","Bord_No15","Bord_No16","Bord_No17","Bord_No18","Bord_No19","Bord_No20","Bord_No21","Bord_No22","Bord_No23","Bord_No24","Bord_No25","Bord_No26","Bord_No27","Bord_No28","Bord_No29","Bord_No30","Bord_No31","Bord_No32","Bord_No33","Bord_No34","Bord_No35","Bord_No36","Bord_No37","Bord_No38","Bord_No39","Bord_No40","Bord_No41","Bord_No42","Bord_No43","Bord_No44","Bord_No45","Bord_No46","Bord_No47","Bord_No48","Bord_No49","Bord_No50","Bord_No51","Bord_No52","Bord_No53","Bord_No54","Bord_No55","Bord_No56","Bord_No57","Bord_No58","Bord_No59","Bord_No60","Bord_No61","Bord_No62","Bord_No63","Bord_No64","Bord_No65","Bord_No66","Bord_No67","Bord_No68","Bord_No69","Bord_No70","Bord_No71","Bord_No72","Bord_No73","Bord_No74","Bord_No75","Bord_No76","Bord_No77","Bord_No78","Bord_No79","Bord_No80","Bord_No81","Bord_No82","Bord_No83","Bord_No84","Bord_No85","Bord_No86","Bord_No87","Bord_No88","Bord_No89","Bord_No90","Bord_No91","Bord_No92","Bord_No93","Bord_No94","Bord_No95","Bord_No96","Bord_No97","Bord_No98","Bord_No99","Bord_No100","Bord_No101","Bord_No102","Bord_No103","Bord_No104","Bord_No105","Bord_No106","Bord_No107","Bord_No108","Bord_No109","Bord_No110","Bord_No111","Bord_No112","Bord_No113","Bord_No114","Bord_No115","Bord_No116","Bord_No117","Bord_No118","Bord_No119","Bord_No120","Bord_No121","Bord_No122","Bord_No123","Bord_No124","Bord_No125","Bord_No126","Bord_No127"],
		["TopDoor_Close","TopDoor_Open","SunShade"],
		["Door_Enabled","Door_Disabled"],
		["Passenger_None", "Passenger_Few", "Passenger_Many"],
		["[R]Light_On","[R]Light_Switching","[R]Light_Off","[R]Light_Inversion"],
		["[R]ExLight_Auto","[R]ExLight_Off","[R]ExLight_On_o-o","[R]ExLight_On_o x","ExLight_On_x o"],
		["[R]Bord_None","[R]Bord_Training","[R]Bord_No2","[R]Bord_No3","[R]Bord_No4","[R]Bord_No5","[R]Bord_No6","[R]Bord_No7","[R]Bord_No8","[R]Bord_No9","[R]Bord_No10","[R]Bord_No11","[R]Bord_No12","[R]Bord_No13","[R]Bord_No14","[R]Bord_No15","[R]Bord_No16","[R]Bord_No17","[R]Bord_No18","[R]Bord_No19","[R]Bord_No20","[R]Bord_No21","[R]Bord_No22","[R]Bord_No23","[R]Bord_No24","[R]Bord_No25","[R]Bord_No26","[R]Bord_No27","[R]Bord_No28","[R]Bord_No29","[R]Bord_No30","[R]Bord_No31","[R]Bord_No32","[R]Bord_No33","[R]Bord_No34","[R]Bord_No35","[R]Bord_No36","[R]Bord_No37","[R]Bord_No38","[R]Bord_No39","[R]Bord_No40","[R]Bord_No41","[R]Bord_No42","[R]Bord_No43","[R]Bord_No44","[R]Bord_No45","[R]Bord_No46","[R]Bord_No47","[R]Bord_No48","[R]Bord_No49","[R]Bord_No50","[R]Bord_No51","[R]Bord_No52","[R]Bord_No53","[R]Bord_No54","[R]Bord_No55","[R]Bord_No56","[R]Bord_No57","[R]Bord_No58","[R]Bord_No59","[R]Bord_No60","[R]Bord_No61","[R]Bord_No62","[R]Bord_No63","[R]Bord_No64","[R]Bord_No65","[R]Bord_No66","[R]Bord_No67","[R]Bord_No68","[R]Bord_No69","[R]Bord_No70","[R]Bord_No71","[R]Bord_No72","[R]Bord_No73","[R]Bord_No74","[R]Bord_No75","[R]Bord_No76","[R]Bord_No77","[R]Bord_No78","[R]Bord_No79","[R]Bord_No80","[R]Bord_No81","[R]Bord_No82","[R]Bord_No83","[R]Bord_No84","[R]Bord_No85","[R]Bord_No86","[R]Bord_No87","[R]Bord_No88","[R]Bord_No89","[R]Bord_No90","[R]Bord_No91","[R]Bord_No92","[R]Bord_No93","[R]Bord_No94","[R]Bord_No95","[R]Bord_No96","[R]Bord_No97","[R]Bord_No98","[R]Bord_No99","[R]Bord_No100","[R]Bord_No101","[R]Bord_No102","[R]Bord_No103","[R]Bord_No104","[R]Bord_No105","[R]Bord_No106","[R]Bord_No107","[R]Bord_No108","[R]Bord_No109","[R]Bord_No110","[R]Bord_No111","[R]Bord_No112","[R]Bord_No113","[R]Bord_No114","[R]Bord_No115","[R]Bord_No116","[R]Bord_No117","[R]Bord_No118","[R]Bord_No119","[R]Bord_No120","[R]Bord_No121","[R]Bord_No122","[R]Bord_No123","[R]Bord_No124","[R]Bord_No125","[R]Bord_No126","[R]Bord_No127"],
		["[R]TopDoor_Close","[R]TopDoor_Open","[R]SunShade"],
		["SpeedSign_Limit", "SpeedSign_Notch", "SpeedSign_Speed", "SpeedSign_Off"],
		["WheelSpark_Auto", "WheelSpark_On", "WheelSpark_Off", "WheelSpark_OnR", "WheelSpark_OnL", "WheelSpark_OnLR"]
	],
*/

	//数値設定
	var doorMove = 0.63, //ドア開閉距離(m)
		pantaDistanceF = 6.0, //前パンタ中心の前後位置(m)
		pantaDistanceR = -6.0, //後パンタ中心の前後位置(m)
		YpantaOfsetF = 0.0, //前パンタの上下移動量(m)
		YpantaOfsetR = 0.0, //後パンタの上下移動量(m)
		pantaType = "W51", //パンタ高(Normal:標準-格納 / W51:W51-格納 / Compatible:標準-W51)
		customButton = 12, //カスタムボタンの個数
		isOneManCar = false, //ワンマンカーとして実装するか
		useBord = [false, false, 0, false, false, 0, false, false],  //サボを使うか[前面種別, 前面行先, 前面記念板をどこに刺すか(0:独立 1:種別刺し 2:行先刺し), 後面種別, 後面行先, 後面記念板をどこに刺すか, 側面種別, 側面行先],
		AutoExL_8_oo = [], //急行灯を自動点灯(両点灯)させる幕番号
		AutoExL_8_ox = [], //急行灯を自動点灯(左点灯)させる幕番号
		AutoExL_8_xo = [], //急行灯を自動点灯(右点灯)させる幕番号
		AutoExL_9_oo = [3,4,5,6,7,8,9,10,11,12,13,14,15,16,17], //急行灯を自動点灯(両点灯)させるアナウンス番号
		AutoExL_9_ox = [], //急行灯を自動点灯(左点灯)させるアナウンス番号
		AutoExL_9_xo = [2], //急行灯を自動点灯(右点灯)させるアナウンス番号
		AutoSpark_8 = [], //車輪から火花を散らせる幕番号
		AutoSpark_9 = [17]; //車輪から火花を散らせるアナウンス番号

	var seatType = "Conversion";		//座席タイプ(Conversion:転換クロス / Rotation:回転クロス / Long:ロング)
	var rotationpos = [0, 0, 0, 180]; 	//[ 回転中心[x,y,z],回転角度[度] ]
	var seatofset = [0, 0, 0]; 	//モデルのオフセット(配置前の微調整用)
	var slotpos = [				//座席設定(slotpos若しくはseatposFをまんま張り付ける)
		[0.8, 0.1, 8.78, 2], [-0.8, 0.1, 8.78, 2], [0.8, 0.1, -8.78, 2], [-0.8, 0.1, -8.78, 2],
		[0.74, -0.6, 3.4, 2], [-0.74, -0.6, 3.4, 2], [0.74, -0.6, 2.42, 2], [-0.74, -0.6, 2.42, 2], [0.74, -0.6, 1.46, 2], [-0.74, -0.6, 1.46, 2], [0.74, -0.6, 0.48, 2], [-0.74, -0.6, 0.48, 2], [0.74, -0.6, -0.48, 2], [-0.74, -0.6, -0.48, 2], [0.74, -0.6, -1.45, 2], [-0.74, -0.6, -1.45, 2], [0.74, -0.6, -2.43, 2], [-0.74, -0.6, -2.43, 2], [0.74, -0.6, -3.4, 2], [-0.74, -0.6, -3.4, 2],
		[-0.8, 1.06, 5.34, 2], [-0.8, 1.06, 4.36, 2], [0.8, 1.06, 3.4, 2], [-0.8, 1.06, 3.4, 2], [0.8, 1.06, 2.42, 2], [-0.8, 1.06, 2.42, 2], [0.8, 1.06, 1.46, 2], [-0.8, 1.06, 1.46, 2], [0.8, 1.06, 0.49, 2], [-0.8, 1.06, 0.49, 2], [0.8, 1.06, -0.49, 2], [-0.8, 1.06, -0.49, 2], [0.8, 1.06, -1.46, 2], [-0.8, 1.06, -1.46, 2], [0.8, 1.06, -2.42, 2], [-0.8, 1.06, -2.42, 2], [0.8, 1.06, -3.4, 2], [-0.8, 1.06, -3.4, 2], [0.8, 1.06, -4.36, 2], [0.8, 1.06, -5.34, 2]
	];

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
		render_light(entity, pass, st, cb, AutoExL_8_oo, AutoExL_8_ox, AutoExL_8_xo, AutoExL_9_oo, AutoExL_9_ox, AutoExL_9_xo);
		render_body(entity, pass, st, cb, doorMove, isOneManCar, useBord, seatType, rotationpos, seatofset, slotpos, AutoSpark_8, AutoSpark_9);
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
function render_body(entity, pass, st, cb, doorMove, isOneManCar, useBord, seatType, rotationpos, seatofset, slotpos, AutoSpark_8, AutoSpark_9){

	var ssF = 0;
	if(cb[3] == 2)ssF = 1;
	var ssB = 0;
	if(cb[9] == 2)ssB = 1;

	cb[3] = Math.floor(cb[3]);
	if(cb[3] > 1)cb[3] = 0;
	cb[5] = Math.floor(cb[5]);
	cb[9] = Math.floor(cb[9]);
	if(cb[9] > 1)cb[9] = 0;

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
			if(useSpeedDisplay) render_ddssign(entity, pass, st, cb, false, false);
			render_carNum(entity);
			if(isRenderBogie) render_bogie(entity, bogieSet, false, st, cb, AutoSpark_8, AutoSpark_9);
			passenger[cb[5]].render(renderer);
			Back_Cab.render(renderer);
			if(useSpeedDisplay) render_ddssign(entity, pass, st, cb, false, true);
			render_seat(entity, seatType, rotationpos, seatofset, slotpos);

			F_TopDoor[cb[3]].render(renderer);
			F_CabDoor[cdIf].render(renderer);
			F_SunShade[ssF].render(renderer);
			F_TopDoor_al[cb[3]].render(renderer);
			F_CabDoor_al[cdIf].render(renderer);

			B_TopDoor[cb[9]].render(renderer);
			B_CabDoor[cdIb].render(renderer);
			B_SunShade[ssB].render(renderer);
			B_TopDoor_al[cb[9]].render(renderer);
			B_CabDoor_al[cdIb].render(renderer);

			if(st[11] == 2){
				doorLa_R[0].render(renderer);
				doorLa_L[0].render(renderer);
			}else{
				if(doorMoveR == 0) doorLa_R[0].render(renderer);
				if(doorMoveL == 0) doorLa_L[0].render(renderer);
			}

			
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
				if(useSpeedDisplay) render_ddssign(entity, pass, st, cb, false, false);
				render_carNum(entity);
				passenger[cb[5]].render(renderer);
				render_seat(entity, seatType, rotationpos, seatofset, slotpos);
				render_door(entity, pass, st, cb, doorMoveL, doorMoveR);

				if(st[0] == 0 && st[10] != 1){ }else{
					F_TopDoor[cb[3]].render(renderer);
				}
				F_CabDoor[cdIf].render(renderer);
				F_SunShade[ssF].render(renderer);
				if(st[0] == 1 && st[10] != 1){ }else{
					B_TopDoor[cb[9]].render(renderer);
				}
				B_CabDoor[cdIb].render(renderer);
				B_SunShade[ssB].render(renderer);
				Back_Cab.render(renderer);
				if(useSpeedDisplay) render_ddssign(entity, pass, st, cb, false, true);
			}
			GL11.glPopMatrix();
			
		}

		if(pass == 4){ //Light2テクスチャ描画
				
			GL11.glPushMatrix();
			if(st[5] == 2){
				if(st[0] == 0 && st[10] != 1){ }else{
					if(cb[3]==1) F_TopDoor[cb[3]].render(renderer);
					body.render(renderer);
					if(useSpeedDisplay) render_ddssign(entity, pass, st, cb, false, false);
					render_carNum(entity);
					F_CabDoor[cdIf].render(renderer);
					F_SunShade[ssF].render(renderer);
				}
				if(st[0] == 1 && st[10] != 1){ }else{
					if(cb[9]==1) B_TopDoor[cb[9]].render(renderer);
					Back_Cab.render(renderer);
					if(useSpeedDisplay) render_ddssign(entity, pass, st, cb, false, true);
					B_CabDoor[cdIb].render(renderer);
					B_SunShade[ssB].render(renderer);
				}
			}
			GL11.glPopMatrix();

		}
	}

	if(pass == 1){ //半透明描画
		GL11.glPushMatrix();
			if(version != "1.7.10"){Packages.jp.ngt.ngtlib.renderer.GLHelper.setBrightness(entity ? entity.func_70070_b() : 0);}
				alpha.render(renderer);
				F_TopDoor_al[cb[3]].render(renderer);
				F_CabDoor_al[cdIf].render(renderer);
				B_TopDoor_al[cb[9]].render(renderer);
				B_CabDoor_al[cdIb].render(renderer);
				if(st[5] != 2){
					alpha_shine.render(renderer);
					F_SunShade[ssF].render(renderer);
					B_SunShade[ssB].render(renderer);
				}else{
					if(st[0] == 0 && st[10] != 1) F_SunShade[ssF].render(renderer);
					if(st[0] == 1 && st[10] != 1) B_SunShade[ssB].render(renderer);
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
		
					render_sign(entity, pass, st, cb, useBord, true);

					if(st[5] == 2){
						alpha_shine.render(renderer);

						if(st[0] == 0 && st[10] != 1){ }else{
							if(pass == 1) F_SunShade[ssF].render(renderer);
						}
						if(st[0] == 1 && st[10] != 1){ }else{
							if(pass == 1) B_SunShade[ssB].render(renderer);
						}
					}
					
					if(isRenderBogie && isActiveWheelSpark) render_bogie(entity, bogieSet, true, st, cb, AutoSpark_8, AutoSpark_9);
					if(useSpeedDisplay) render_ddssign(entity, pass, st, cb, true, true);

				GL11.glColor4f(1.0, 1.0, 1.0, 1.0);
				if(version=="1.7.10") GLHelper.setBrightness(entity ? entity.func_70070_b(0) : 0);
				else GLHelper.setBrightness(entity ? entity.func_70070_b() : 0);
				GLHelper.enableLighting();
			GL11.glPopMatrix();
		}
	}
}

//##### render_ライト ####################
function render_light(entity, pass, st, cb, AutoExL_8_oo, AutoExL_8_ox, AutoExL_8_xo, AutoExL_9_oo, AutoExL_9_ox, AutoExL_9_xo){

	var fHI = 0;
	var fTI = 0;
	var fTIr = 0;
	var fEI = 0;
	var fEIr = 0;

	var bHI = 0;
	var bTI = 0;
	var bTIr = 0;
	var bEI = 0;
	var bEIr = 0;

	var st0f = 0;
	var st0r = 0;

	var cb0 = 0;
	var cb1 = 0;
	var cb1r = 0;
	var cb6 = 0;
	var cb7 = 0;
	var cb7r = 0;

	if(cb[1] == 0){
		if(AutoExL_8_oo.indexOf(Math.floor(st[8])) != -1){ cb1 = 1; cb1r = 1;}
		if(AutoExL_8_ox.indexOf(Math.floor(st[8])) != -1){ cb1 = 1; cb1r = 0;}
		if(AutoExL_8_xo.indexOf(Math.floor(st[8])) != -1){ cb1 = 0; cb1r = 1;}
		if(AutoExL_9_oo.indexOf(Math.floor(st[9])) != -1){ cb1 = 1; cb1r = 1;}
		if(AutoExL_9_ox.indexOf(Math.floor(st[9])) != -1){ cb1 = 1; cb1r = 0;}
		if(AutoExL_9_xo.indexOf(Math.floor(st[9])) != -1){ cb1 = 0; cb1r = 1;}
	}else if(cb[1] == 1){
		cb1 = 0; cb1r = 0;
	}else if(cb[1] == 2){
		cb1 = 1; cb1r = 1;
	}else if(cb[1] == 3){
		cb1 = 1; cb1r = 0;
	}else{
		cb1 = 0; cb1r = 1;
	}

	if(cb[7] == 0){
		if(AutoExL_8_oo.indexOf(Math.floor(st[8])) != -1){ cb7 = 1; cb7r = 1;}
		if(AutoExL_8_ox.indexOf(Math.floor(st[8])) != -1){ cb7 = 1; cb7r = 0;}
		if(AutoExL_8_xo.indexOf(Math.floor(st[8])) != -1){ cb7 = 0; cb7r = 1;}
		if(AutoExL_9_oo.indexOf(Math.floor(st[9])) != -1){ cb7 = 1; cb7r = 1;}
		if(AutoExL_9_ox.indexOf(Math.floor(st[9])) != -1){ cb7 = 1; cb7r = 0;}
		if(AutoExL_9_xo.indexOf(Math.floor(st[9])) != -1){ cb7 = 0; cb7r = 1;}
	}else if(cb[7] == 1){
		cb7 = 0; cb7r = 0;
	}else if(cb[7] == 2){
		cb7 = 1; cb7r = 1;
	}else if(cb[7] == 3){
		cb7 = 1; cb7r = 0;
	}else{
		cb7 = 0; cb7r = 1;
	}

	if(useIndividual == false){
		if(cb1r == 1) cb1 = 1;
		if(cb7r == 1) cb7 = 1;
		if(cb1 == 1) cb1r = 1;
		if(cb7 == 1) cb7r = 1;
	}

	
	if(cb[0] == 3){
		st0f = 1-st[0];
		cb0 = 0;
	}else{
		st0f = st[0];
		cb0 = cb[0];
	}
	
	if(cb[6] == 3){
		st0r = 1-st[0];
		cb6 = 0;
	}else{
		st0r = st[0];
		cb6 = cb[6];
	}
	
	if(st [11] != 2){
		if(st[5] != 0){
			if(cb[3] != 1){
				if(st0f == 0){
					if(cb0 != 2)fHI = 1;
					if(cb0 == 1)fTI = 1;
					fEI = cb1;
					fEIr = cb1r;
				}else{
					if(cb0 != 2)fTI = 1;
				}
			}
			if(cb[9] != 1){
				if(st0r == 1){
					if(cb6 != 2)bHI = 1;
					if(cb6 == 1)bTI = 1;
					bEI = cb7;
					bEIr = cb7r;
				}else{
					if(cb6 != 2)bTI = 1;
				}
			} 
		}
	}
	
	fTIr = fTI;
	bTIr = bTI;
	
	if(useOneSide_swich){
		if(cb0 == 1){fTI = 1; fTIr = 0;}
		if(cb6 == 1){bTI = 1; bTIr = 0;}  
	}

	//尾灯と急行灯が共用
	var isRenderTailF = true;
	var isRenderTailFr = true;
	var isRenderTailB = true;
	var isRenderTailBr = true;
	var isRenderExpF = true;
	var isRenderExpFr = true;
	var isRenderExpB = true;
	var isRenderExpBr = true;
	if(dualUseTail){
		if(fTI == 0 && fEI == 1) isRenderTailF = false;
		if(fTIr == 0 && fEIr == 1) isRenderTailFr = false;
		if(bTI == 0 && bEI == 1) isRenderTailB = false;
		if(bTIr == 0 && bEIr == 1) isRenderTailBr = false;
		isRenderExpF = (fTI == 0 && fEI == 1);
		isRenderExpFr = (fTIr == 0 && fEIr == 1);
		isRenderExpB = (bTI == 0 && bEI == 1);
		isRenderExpBr = (bTIr == 0 && bEIr == 1);
	}


	GL11.glPushMatrix();
		LightFH[fHI].render(renderer);
		if(isRenderTailF) LightFT[fTI].render(renderer);
		if(isRenderTailFr) LightFTr[fTIr].render(renderer);
		if(isRenderExpF) LightFE[fEI].render(renderer);
		if(isRenderExpFr) LightFEr[fEIr].render(renderer);

		LightBH[bHI].render(renderer);
		if(isRenderTailB) LightBT[bTI].render(renderer);
		if(isRenderTailBr) LightBTr[bTIr].render(renderer);
		if(isRenderExpB) LightBE[bEI].render(renderer);
		if(isRenderExpBr) LightBEr[bEIr].render(renderer);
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

//##### render_座席 ####################
function render_seat(entity, seatType, rotationpos, seatofset, slotpos){

	var version = MCVersionChecker();

	var seat_r = 0;
	if(entity != null){
	 	if(version == "1.12.2"){
		 	seat_r = (entity.seatRotation)/2+0.5;
	 	}else{
			seat_r = (entity.seatRotation)/90+0.5;
	 	}
	}

	var Angle = 'Y';
	if(seatType == "Conversion") Angle = 'X';

	for(var i = 0; i < slotpos.length; i++) {
		var seatpos = slotpos[i];

		GL11.glPushMatrix();
			GL11.glTranslatef(seatpos[0], seatpos[1], seatpos[2]);
			GL11.glTranslatef(seatofset[0], seatofset[1], seatofset[2]);
			if(seatpos[0] > 0){
				seatA1L.render(renderer);
				if(Angle == 'Y'){ renderer.rotate(-rotationpos[3] * seat_r, Angle, rotationpos[0], rotationpos[1], rotationpos[2]); }
				else{ renderer.rotate(rotationpos[3] * seat_r, Angle, rotationpos[0], rotationpos[1], rotationpos[2]); }
				seatA2L.render(renderer);
			}else{
				seatA1R.render(renderer);
				renderer.rotate(rotationpos[3] * seat_r, Angle, rotationpos[0], rotationpos[1], rotationpos[2]);
				seatA2R.render(renderer);
			
			}
		GL11.glPopMatrix();
	}
}

//##### render_車番 ####################
function render_carNum(entity){

	var version = MCVersionChecker();
	var TrainName = "";

	if(entity != null){
		if(version == "1.7.10"){
			TrainName = entity.getModelName();
		}else{
			TrainName = entity.getResourceState().getResourceName();
		}
	}

	var carNum_index = 0;

	var match = TrainName.match(/#(\d{1,})$/); // 末尾に「#数字」があるか確認

	if (match) {
		var numStr = match[1]; // #以降の数字を取り出す

		if (numStr.length > 2) { // 2桁以上の場合は下2桁を使用
			numStr = numStr.substr(numStr.length - 2, 2);
		}

		carNum_index = parseInt(numStr, 10); // 数字を整数に変換
	} else {
		carNum_index = 0; // 該当部分がない場合は0
	}

	GL11.glPushMatrix();
		carNum[carNum_index].render(renderer);
	GL11.glPopMatrix();

}

//##### render_方向幕 ####################
function render_sign(entity, pass, st, cb, useBord, isShine){


	//useBord = [false, false, 0, false, false, 0, false, false];  //サボを使うか[前面種別, 前面行先, 前面記念板をどこに刺すか(0:独立 1:種別刺し 2:行先刺し), 後面種別, 後面行先, 後面記念板をどこに刺すか, 後面種別, 後面行先],
	/*カスタムボタン設定
		//前照灯(前)
		//種別灯(前)
		//記念系統板(前)
		//貫通路(前)or日よけ
		//締切
		//乗客
		//前照灯(後)
		//種別灯(後)
		//記念系統板(後)
		//貫通路(後)
	 */

	var st8 = Math.floor(st[8]);
	var st9 = Math.floor(st[9]);
	var st11 = Math.floor(st[11]);
	var cb2 = Math.floor(cb[2]);
	var cb3 = Math.floor(cb[3]);
	var cb8 = Math.floor(cb[8]);
	var cb9 = Math.floor(cb[9]);

	GL11.glPushMatrix();
		if(isShine == false){						//強制発光じゃないとき
			if(useBord[2] == 2){					//記念板を前面行先刺しに刺すとき
				if(cb3 != 1) s_board[cb2].render(renderer);	//貫通扉が開いていない(連結中でない)ときに描画
			}else{	
				s_board[cb2].render(renderer);			//記念板を前面行先刺しに刺さないとき常時描画
			}

			if(useBord[0] == false){				//前面種別がサボじゃないとき
				if(useBord[2] == 1){					//記念板を前面種別刺しに刺すとき
					if(st11 == 2 && cb2 == 0) r_type[st9].render(renderer);	//パンタ下がってて記念板がないときに描画
				}else{							//記念板を前面種別刺しに刺さないとき
					if(st11 == 2) r_type[st9].render(renderer);		//パンタ下がってるときに描画
				}
			}else{							//前面種別がサボのとき
				if(useBord[2] == 1){					//記念板を前面種別刺しに刺すとき
					if(cb2 == 0) r_type[st9].render(renderer);		//記念板がないときに描画
				}else{							//記念板を前面種別刺しに刺さないとき
					r_type[st9].render(renderer);				
				}
			}

			if(useBord[1] == false){				//前面行先がサボじゃないとき
				if(useBord[2] == 1){					//記念板を前面行先刺しに刺すとき
					if(st11 == 2 && cb2 == 0) r_dest[st8].render(renderer);	//パンタ下がってて記念板がないときに描画
				}else{							//記念板を前面行先刺しに刺さないとき
					if(st11 == 2) r_dest[st8].render(renderer);		//パンタ下がってるときに描画
				}
			}else if(cb3 != 1){					//前面行先がサボかつ貫通扉が開いていない(連結中でない)とき
				if(useBord[2] == 1){					//記念板を前面行先刺しに刺すとき
					if(cb2 == 0) r_dest[st8].render(renderer);		//記念板がないときに描画
				}else{							//記念板を前面行先刺しに刺さないとき
					r_dest[st8].render(renderer);				
				}
			}
		}else{
			if(useBord[0] == false){				//前面種別がサボじゃないとき
				if(useBord[2] == 1){					//記念板を前面種別刺しに刺すとき
					if(cb2 == 0) r_type[st9].render(renderer);		//記念板がないときに描画
				}else{							//記念板を前面種別刺しに刺さないとき
					r_type[st9].render(renderer);
				}
			}

			if(useBord[1] == false){				//前面行先がサボじゃないとき
				if(useBord[2] == 1){					//記念板を前面行先刺しに刺すとき
					if(cb2 == 0) r_dest[st8].render(renderer);		//記念板がないときに描画
				}else{							//記念板を前面行先刺しに刺さないとき
					r_dest[st8].render(renderer);
				}
			}
		}
	GL11.glPopMatrix();

	GL11.glPushMatrix();
		if(isShine == false){//強制発光じゃないとき
			if(useBord[5] == 2){					//記念板を前面行先刺しに刺すとき
				if(cb9 != 1) Bs_board[cb8].render(renderer);	//貫通扉が開いていない(連結中でない)ときに描画
			}else{	
				Bs_board[cb8].render(renderer);			//記念板を前面行先刺しに刺さないとき常時描画
			}

			if(useBord[3] == false){				//後面種別がサボじゃないとき
				if(useBord[5] == 1){					//記念板を後面種別刺しに刺すとき
					if(st11 == 2 && cb8 == 0) Br_type[st9].render(renderer);	//パンタ下がってて記念板がないときに描画
				}else{							//記念板を後面種別刺しに刺さないとき
					if(st11 == 2) Br_type[st9].render(renderer);		//パンタ下がってるときに描画
				}
			}else{							//後面種別がサボのとき
				if(useBord[5] == 1){					//記念板を後面種別刺しに刺すとき
					if(cb8 == 0) Br_type[st9].render(renderer);		//記念板がないときに描画
				}else{							//記念板を後面種別刺しに刺さないとき
					Br_type[st9].render(renderer);				
				}
			}

			if(useBord[4] == false){				//後面行先がサボじゃないとき
				if(useBord[5] == 1){					//記念板を後面行先刺しに刺すとき
					if(st11 == 2 && cb8 == 0) Br_dest[st8].render(renderer);	//パンタ下がってて記念板がないときに描画
				}else{							//記念板を後面行先刺しに刺さないとき
					if(st11 == 2) Br_dest[st8].render(renderer);		//パンタ下がってるときに描画
				}
			}else if(cb9 != 1){					//後面行先がサボかつ貫通扉が開いていない(連結中でない)とき
				if(useBord[5] == 1){					//記念板を後面行先刺しに刺すとき
					if(cb8 == 0) Br_dest[st8].render(renderer);		//記念板がないときに描画
				}else{							//記念板を後面行先刺しに刺さないとき
					Br_dest[st8].render(renderer);				
				}
			}
		}else{
			if(useBord[3] == false){				//後面種別がサボじゃないとき
				if(useBord[5] == 1){					//記念板を後面種別刺しに刺すとき
					if(cb8 == 0) Br_type[st9].render(renderer);		//記念板がないときに描画
				}else{							//記念板を後面種別刺しに刺さないとき
					Br_type[st9].render(renderer);
				}
			}

			if(useBord[4] == false){				//後面行先がサボじゃないとき
				if(useBord[5] == 1){					//記念板を後面行先刺しに刺すとき
					if(cb8 == 0) Br_dest[st8].render(renderer);		//記念板がないときに描画
				}else{							//記念板を後面行先刺しに刺さないとき
					Br_dest[st8].render(renderer);
				}
			}
		}
	GL11.glPopMatrix();

	GL11.glPushMatrix();
		if(isShine == false){	//強制発光じゃないとき
			if(useBord[6] == false){				//側面種別がサボじゃないとき
				if(st11 == 2) Sr_type[st9].render(renderer);		//パンタ下がってるときに描画
			}else{							//側面種別がサボのとき
				Sr_type[st9].render(renderer);
			}

			if(useBord[7] == false){				//側面行先がサボじゃないとき
				if(st11 == 2) Sr_dest[st8].render(renderer);		//パンタ下がってるときに描画
			}else{							//側面行先がサボのとき
				Sr_dest[st8].render(renderer);
			}
		}else{
			if(useBord[6] == false){				//側面種別がサボじゃないとき
				Sr_type[st9].render(renderer);
			}

			if(useBord[7] == false){				//側面行先がサボじゃないとき
				Sr_dest[st8].render(renderer);
			}
		}
	GL11.glPopMatrix();
}

//##### render_競争研用車内表示器 ####################
function render_ddssign(entity, pass, st, cb, isShine, isBackCab){


	var st2 = Math.floor(st[2]);	//信号
	var cb10 = Math.floor(cb[10]);	//表記モード
	var speed = 0;			//速度
	var notch = 0;			//ノッチ
	if(entity != null) speed = Math.floor(entity.getSpeed()*72);
	if(entity != null) notch = Math.floor(entity.getNotch());
	if(speed < 0) speed = -speed;

	if(isShine == false){
		GL11.glPushMatrix();
		if(isBackCab){
			spD_caseB.render(renderer);
		}else{
			spD_caseF.render(renderer);
		}
		GL11.glPopMatrix();
	}else{
		GL11.glPushMatrix();
		var displayNum = [10,10,10];
		
		if(cb10 == 0){	//制限速度
			if(st2 > 64) st2 = st2 - 63;
			displayNum = splitDigits(st2 * 5);
			if(st2 == 64) displayNum = [10,10,10];
			if(st2 < 2) displayNum = [10,10,10];
		}
		if(cb10 == 1){	//ノッチ
			if(notch > 0 && notch < 6){		//力行
				spD_xPx.render(renderer);
				displayNum = [10, 10, splitDigits(notch)[2]];
			}else if(notch == 0){			//切
				spD_xxn.render(renderer);
				displayNum = [10, 10, 10];
			}else if(notch == -8){			//非常
				spD_xEb.render(renderer);
				displayNum = [10, 10, 10];
			}else if(notch < 0 && notch > -8){	//減速
				spD_xbx.render(renderer);
				displayNum = [10, 10, splitDigits(-notch)[2]];
			}else{					//そのほか(エラー)
				spD_Err.render(renderer);
				displayNum = [10, 10, 10];
			}
		}
		if(cb10 == 2){	//実速度
			displayNum = splitDigits(speed);
		}
		
		spD_0xx[displayNum[0]].render(renderer);
		spD_x0x[displayNum[1]].render(renderer);
		spD_xx0[displayNum[2]].render(renderer);
		GL11.glPopMatrix();
	}
}

function splitDigits(num) {	//0から999までの数字を桁ごとに分解する。ただし「85」のような数字は [10, 8, 5] と返す(空白のけたは10を返す)
	var ones, tens, hundreds;

	if (num === 0) {
		// 特例：0 のときは 1の位に0、それ以外は10
		ones = 0;
		tens = 10;
		hundreds = 10;
	} else {
		// 各桁を抽出
		ones = num % 10;
		tens = (num >= 10) ? Math.floor(num / 10) % 10 : 10;
		hundreds = (num >= 100) ? Math.floor(num / 100) % 10 : 10;
	}

	return [hundreds, tens, ones];	// [百の位, 十の位, 一の位] の順で返す
}

//##### render_台車 ####################
function render_bogie(entity, bogieSet, isShine, st, cb, AutoSpark_8, AutoSpark_9){
	
	//初期化
	var f0 = 0.0,
		bodyYaw = 0.0,
		bogieFYaw = 0.0,
		bogieBYaw = 0.0,
		bogieMYaw = 0.0,
		bodyPitch = 0.0,
		bogieFPitch = 0.0,
		bogieBPitch = 0.0,
		slideX = 0.0,
		slideY = 0.0;
	
	
	//取得
	if(entity!=null && entity.getBogie(0)!=null && entity.getBogie(1)!=null){
		f0 = renderer.getWheelRotationR(entity);
		
		bodyYaw = entity.field_70177_z;
		
		//前台車ヨーローカル角
		var i = entity.getBogie(0).field_70177_z - bodyYaw;
		if(i>180){
			bogieFYaw = i - 360;
		}else if(i<-180){
			bogieFYaw = i + 360;
		}else{
			bogieFYaw = i;
		}
		//後台車ヨーローカル角
		var i = entity.getBogie(1).field_70177_z - bodyYaw - 180;
		if(i>180){
			bogieBYaw = i - 360;
		}else if(i<-180){
			bogieBYaw = i + 360;
		}else{
			bogieBYaw = i;
		}
		
		//ピッチローカル角
		bodyPitch = entity.field_70125_A;
		bogieFPitch = entity.getBogie(0).field_70125_A * -1 + bodyPitch;
		bogieBPitch = entity.getBogie(1).field_70125_A + bodyPitch;
		
	}
	
	if(isMiddleBogie){
		//計算
		//中台車横偏位
		var FYawR = bogieSet["bd0"] / getTri("Dsin",bogieFYaw);
		if(isFinite(FYawR)){
			var slideXF = FYawR - FYawR * getTri("Dcos",bogieFYaw);
		}else{
			var slideXF = 0.0;
		}
		var BYawR = bogieSet["bd0"] / getTri("Dsin",bogieBYaw);
		if(isFinite(BYawR)){
			var slideXB = BYawR - BYawR * getTri("Dcos",bogieBYaw);
		}else{
			var slideXB = 0.0;
		}
		slideX = (slideXB - slideXF) / 2;
		
		//中台車縦偏位
		var FPitchR = bogieSet["bd0"] / getTri("Dsin",bogieFPitch);
		if(isFinite(FPitchR)){
			var slideYF = FPitchR - FPitchR * getTri("Dcos",bogieFPitch);
		}else{
			var slideYF = 0.0;
		}
		var BPitchR = bogieSet["bd0"] / getTri("Dsin",bogieBPitch);
		if(isFinite(BPitchR)){
			var slideYB = BPitchR - BPitchR * getTri("Dcos",bogieBPitch);
		}else{
			var slideYB = 0.0;
		}
		slideY = (slideYF - slideYB) / 2;
		
		//中台車ヨー回転
		bogieMYaw = (bogieFYaw + bogieBYaw) * -0.5;
	}

	//火花関連ここから
	var st0 = Math.floor(st[0]);
	var cb11 = Math.floor(cb[11]);
	var notch = 0;

	var isFf_r = false;
	var isFf_l = false;
	var isFb_r = false;
	var isFb_l = false;
	var isBf_r = false;
	var isBf_l = false;
	var isBb_r = false;
	var isBb_l = false;

	var isMf_r = false;
	var isMf_l = false;
	var isMb_r = false;
	var isMb_l = false;
	
	var sp0 = 0;
	var sp1 = 0;


	if(isActiveWheelSpark){
	
		var speed = 0;
		if(entity != null) speed = entity.getSpeed()*72;
		if(speed < 0) st0 = 1 - st0;
	
		if(cb11 < 2){ 
			var doSpark = false;
			if(AutoSpark_8.indexOf(Math.floor(st[8])) != -1)doSpark = true;
			if(AutoSpark_9.indexOf(Math.floor(st[9])) != -1)doSpark = true;
			if(cb11 == 1)doSpark = true;
		
			var notch = 0;
			//if(entity != null) notch = entity.getNotch();		//編成内で操作されてるノッチの取得がそこそこ面倒だったのでブレーキ火花は中止

			if(speed != 0 && doSpark == true){
				isFf_r = (st0 == 0 && (bogieFYaw < -0.2 || notch < 0));
				isFf_l = (st0 == 0 && (bogieFYaw >  0.2 || notch < 0));
				isFb_r = (st0 == 1 && (bogieFYaw < -0.2 || notch < 0));
				isFb_l = (st0 == 1 && (bogieFYaw >  0.2 || notch < 0));
				isBf_r = (st0 == 0 && (bogieFYaw < -0.2 || notch < 0));
				isBf_l = (st0 == 0 && (bogieFYaw >  0.2 || notch < 0));
				isBb_r = (st0 == 1 && (bogieFYaw < -0.2 || notch < 0));
				isBb_l = (st0 == 1 && (bogieFYaw >  0.2 || notch < 0));

				isMf_r = isFf_r;
				isMf_l = isFf_l;
				isMb_r = isFb_r;
				isMb_l = isFb_l;
			}
		}
		if(cb11 == 3 || cb11 == 5){
			if(st0 == 0){
				var isFf_l = true;
				var isBf_l = true;

				var isMf_l = true;
			}else{
				var isFb_l = true;
				var isBb_l = true;

				var isMb_l = true;
			}
		}
		if(cb11 == 4 || cb11 == 5){
			if(st0 == 0){
				var isFf_r = true;
				var isBf_r = true;

				var isMf_r = true;
			}else{
				var isFb_r = true;
				var isBb_r = true;

				var isMb_r = true;
			}
		}
		
		sp0 = Math.floor(Math.random() * 3);
		sp1 = Math.floor(Math.random() * 3);
	}
	//火花関連ここまで
	
	//表示
		//前台車
		GL11.glPushMatrix();
		renderer.rotate(bogieFYaw, 'Y', 0.0, 0.0, bogieSet["bd0"]);
		renderer.rotate(bogieFPitch, 'X', 0.0, 0.0, bogieSet["bd0"]);
		if(isShine == true){
			GL11.glPushMatrix();	//火花関連ここから
				if(isFf_r)WSFf_r[sp0].render(renderer);
				if(isFf_l)WSFf_l[sp1].render(renderer);
				if(isFb_r)WSFb_r[sp0].render(renderer);
				if(isFb_l)WSFb_l[sp1].render(renderer);
			GL11.glPopMatrix();	//火花関連ここまで
		}else{
			GL11.glPushMatrix();
			bogieF.render(renderer);
				GL11.glPushMatrix();
				renderer.rotate(f0, 'X', 0.0, bogieSet["wy0"], bogieSet["bd0"]+bogieSet["wd0"]);
				wheelF1.render(renderer);
				GL11.glPopMatrix();
				GL11.glPushMatrix();
				renderer.rotate(f0, 'X', 0.0, bogieSet["wy0"], bogieSet["bd0"]-bogieSet["wd0"]);
				wheelF2.render(renderer);
				GL11.glPopMatrix();
			GL11.glPopMatrix();
		}
		GL11.glPopMatrix();
	
	if(isMiddleBogie){
		//中台車
		GL11.glPushMatrix();
		GL11.glTranslatef(slideX, slideY, 0.0);
		renderer.rotate(bogieMYaw, 'Y', 0.0, 0.0, 0.0);
		if(isShine == true){
			GL11.glPushMatrix();	//火花関連ここから
				if(isMf_r)WSMf_r[sp0].render(renderer);
				if(isMf_l)WSMf_l[sp1].render(renderer);
				if(isMb_r)WSMb_r[sp0].render(renderer);
				if(isMb_l)WSMb_l[sp1].render(renderer);
			GL11.glPopMatrix();	//火花関連ここまで
		}else{
			GL11.glPushMatrix();
			bogieM.render(renderer);
				GL11.glPushMatrix();
				renderer.rotate(f0, 'X', 0.0, bogieSet["wy1"], bogieSet["wd1"]);
				wheelM1.render(renderer);
				GL11.glPopMatrix();
				GL11.glPushMatrix();
				renderer.rotate(f0, 'X', 0.0, bogieSet["wy1"], -bogieSet["wd1"]);
				wheelM2.render(renderer);
				GL11.glPopMatrix();
			GL11.glPopMatrix();
		}
		GL11.glPopMatrix();
	}
	
		//後台車
		GL11.glPushMatrix();
		renderer.rotate(bogieBYaw, 'Y', 0.0, 0.0, -bogieSet["bd0"]);
		renderer.rotate(bogieBPitch, 'X', 0.0, 0.0, -bogieSet["bd0"]);
		if(isShine == true){
			GL11.glPushMatrix();	//火花関連ここから
				if(isBf_r)WSBf_r[sp1].render(renderer);
				if(isBf_l)WSBf_l[sp0].render(renderer);
				if(isBb_r)WSBb_r[sp1].render(renderer);
				if(isBb_l)WSBb_l[sp0].render(renderer);
			GL11.glPopMatrix();	//火花関連ここまで
		}else{
			GL11.glPushMatrix();
			bogieB.render(renderer);
				GL11.glPushMatrix();
				renderer.rotate(f0, 'X', 0.0, bogieSet["wy0"], -bogieSet["bd0"]+bogieSet["wd0"]);
				wheelB1.render(renderer);
				GL11.glPopMatrix();
				GL11.glPushMatrix();
				renderer.rotate(f0, 'X', 0.0, bogieSet["wy0"], -bogieSet["bd0"]-bogieSet["wd0"]);
				wheelB2.render(renderer);
				GL11.glPopMatrix();
			GL11.glPopMatrix();
		}
		GL11.glPopMatrix();
}


//##### 三角関数 ####################
function getTri(par1, par2){
	//getSin系が重いので配列化して参照
	//par1=sinでrad->sin、par1=Dsinでdeg->sin
	
	//Deg->Rad
	if( par1.match(/[Dd]/) ){
		par2 = par2 * Math.PI / 180;
	}
	
	//丸め
	var x = par2 % 6.284 * 1000;
		x = Math.round(x);
		x = Math.abs(x);
	
	var isSin = Boolean( par1.match("sin") );
	var isCos = Boolean( par1.match("cos") );
	
	//正負
	var isN = 1.0;
	if(par2 < 0){
		isN = -1.0;
	}
	
	switch(true){
		case isSin :
			var y = sinArray[x] * isN;
			break;
		case isCos :
			var y = cosArray[x];
			break;
		default :
			break;
	}
	
	return y;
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