'use strict'

// Artwork is measured in the original 1920 × 1080 coordinate system.
// Each row has its own mobile grouping, independent of the desktop order.
// Coordinates are left, top, right, bottom. The final parameter sets the
// entrance cue relative to adjacent elements on the same board.
const piece = (src, rect, cue=0, motion='lift', shared='') => ({src,rect,cue,motion,shared})
const band = (rect,parts,portion=1,gap=0.052) => ({rect,parts,portion,gap})
const interactive = (hover,row) => ({...row,hover})
const item = (src,rect,cue,motion,portion=1,shared='') =>
  band(rect,[piece(src,rect,cue,motion,shared)],portion)
const studyIntro = src => [
  item(src,[100,110,894,202],0,'title',.9,'experiment'),
  item(src,[98,215,1455,302],.045,'text',1,'study')
]
const vertical = src => item(src,[1736,98,1820,633],0,'side',.69,'three-d')
const grid = []
const gridX = [979,1229,1476,1726], gridY = [134,328,517,706,901]
for (let row=0; row<4; row++) for (let col=0; col<3; col++)
  grid.push(piece('grip',[gridX[col],gridY[row],gridX[col+1],gridY[row+1]],.076+(row*3+col)*.026,'cell'))

// The two fingertip types are paired by object diameter.
const trials = []
for (const [i,L,R] of [[0,103,498],[1,551,949],[2,1004,1398]]) {
  trials.push(piece('pairs',[L,100,R,405],.08+i*.113,'down'))
  trials.push(piece('pairs',[L,444,R,751],.115+i*.113,'up'))
  trials.push(piece('pairs',[L,758,R,803],.145+i*.113,'text'))
}

const boards = [
  {name:'Research Background', dye:0, thin:true, rows:[
    item('background',[100,113,851,220],0,'title',.96),
    band([114,260,1036,550],[
      piece('background',[127,262,506,552],.04,'object'),
      piece('background',[506,284,1033,530],.11,'text')
    ]),
    band([114,584,1036,980],[
      piece('background',[116,584,501,980],.123,'object'),
      piece('background',[501,631,1033,850],.19,'text')
    ]),
    band([1111,230,1736,927],[
      piece('background',[1111,230,1736,350],.12),
      ...[397,499,603].map((y,i)=>piece('background',[1111,y,1736,y+87],.17+i*.055,'right')),
      piece('background',[1111,737,1736,926],.347,'text')
    ],.89)
  ]},
  {name:'Hardware Setup', color:'blue', rows:[
    item('setup',[101,91,666,175],0,'title',.78),
    band([95,246,1013,914],[
      piece('machines',[100,251,469,724],.04,'left'),
      piece('machines',[469,250,610,460],.04,'left'),
      piece('machines',[469,460,610,551],.102,'object'),
      piece('machines',[469,551,610,730],.04,'left'),
      piece('machines',[657,245,897,737],.155,'right'),
      piece('setup',[106,744,447,886],.099),
      piece('setup',[599,744,1012,911],.195)
    ]),
    item('setup',[1066,106,1717,244],.228,'text',.94),
    band([1028,260,1920,935],[
      piece('machines',[1067,254,1920,882],.253,'reveal'),
      piece('setup',[1026,620,1446,937],.369,'object')
    ])
  ]},
  {name:'Experiment Design · Small Object / Thin&Flat Object',dye:1,thin:true,rows:[
    ...studyIntro('targets'),
    band([87,381,930,664],[
      piece('objects',[86,400,336,591],.055,'object'),
      piece('targets',[113,608,313,666],.082),
      piece('targets',[352,417,934,630],.11,'text')
    ]),
    item('targets',[100,697,938,972],.156,'text'),
    band([937,347,1801,670],[
      piece('objects',[934,350,1246,646],.186,'object'),
      piece('targets',[972,613,1221,669],.203),
      piece('targets',[1231,388,1799,669],.232,'text')
    ]),
    item('targets',[961,697,1776,970],.305,'text')
  ]},
  {name:'Experiment Design · Soft Object / Human Skin',dye:2,thin:true,rows:[
    ...studyIntro('sensory'),
    band([105,370,952,670],[
      piece('soft',[653,378,951,598],.05,'right'),
      piece('sensory',[104,412,687,623],.093,'text'),
      piece('sensory',[697,626,889,668],.133)
    ]),
    item('sensory',[99,694,905,1021],.16,'text'),
    band([955,331,1920,672],[
      piece('soft',[1453,336,1920,580],.16,'right'),
      piece('sensory',[963,411,1495,627],.206,'text'),
      piece('sensory',[1618,620,1795,664],.244)
    ]),
    item('sensory',[962,697,1793,999],.283,'text')
  ]},
  {name:'Record & Replay',dye:3,rows:[
    item('record',[98,115,815,221],0,'title',.9),
    item('record',[98,249,833,487],.06,'text'),
    interactive('time',band([934,191,1736,903],[
      piece('curves',[935,191,1736,549],.103,'trace'),
      piece('curves',[935,549,1736,903],.192,'trace')
    ])),
    item('record',[98,528,833,702],.19,'text'),
    item('record',[98,719,833,865],.301,'text')
  ]},
  {name:'Keyframe Recording Interface',color:'mint',rows:[
    item('editor',[99,881,1391,987],.012,'title'),
    item('screen',[108,108,1463,874],.073,'screen'),
    item('editor',[1476,102,1812,895],.196,'text',.62)
  ]},
  {name:'3D Interface · Tool System / World System',dye:4,rows:[
    vertical('coordinates'),
    item('frames',[97,101,972,577],.045,'screen'),
    item('coordinates',[99,621,970,922],.101,'text'),
    band([1043,103,1692,541],[
      piece('frames',[1249,100,1692,541],.134,'right'),
      piece('coordinates',[1043,108,1243,437],.197,'text')
    ],.88),
    band([1043,543,1692,980],[
      piece('frames',[1249,543,1692,980],.228,'right'),
      piece('coordinates',[1043,543,1243,737],.304,'text')
    ],.88)
  ]},
  {name:'3D Interface · Finger Placement',dye:5,rows:[
    vertical('solution'),
    band([100,100,768,920],[
      piece('simulation',[99,98,767,622],.044,'screen'),
      piece('simulation',[99,622,767,922],.121,'up')
    ],.85),
    band([821,99,1698,577],[
      piece('simulation',[871,117,1675,565],.19,'object'),
      piece('solution',[817,526,1694,580],.225)
    ]),
    item('solution',[818,583,1699,925],.3,'text')
  ]},
  {name:'Compensation Method',dye:6,rows:[
    item('compensation',[95,112,791,339],0,'title',.81),
    item('diagram',[98,446,641,617],.067,'screen',.74),
    item('compensation',[98,641,839,984],.122,'text'),
    band([903,99,904,988],[piece('diagram',[894,99,920,988],.068,'rule')],0),
    band([976,110,1776,630],[
      piece('diagram',[975,109,1756,630],.177,'trace'),
      piece('compensation',[966,526,1782,580],.31,'right')
    ]),
    item('compensation',[968,637,1779,982],.337,'text')
  ]},
  {name:'Accuracy & Stability',color:'blue',rows:[
    item('accuracy',[92,426,927,535],0,'title'),
    item('accuracy',[92,576,926,789],.083,'text'),
    interactive('magnify',band([979,134,1726,901],grid,.94)),
    item('accuracy',[1034,908,1628,944],.372,'text',.91),
    item('accuracy',[92,803,926,914],.274,'text')
  ]},
  {name:'Grasping Small Object',dye:7,rows:[
    item('scoring',[1310,112,1824,456],.015,'title',.53),
    item('scoring',[949,456,1823,903],.1,'text'),
    band([901,101,909,984],[piece('scoring',[894,101,918,984],.074,'rule')],0),
    band([184,97,833,986],[
      piece('scoring',[184,97,833,357],.1,'object'),
      piece('scoring',[184,357,833,694],.19,'object'),
      piece('scoring',[184,694,833,939],.281,'object'),
      piece('scoring',[184,939,833,987],.369)
    ],.86)
  ]},
  {name:'Small Object',dye:8,rows:[
    item('pairs',[1719,98,1823,662],0,'side',.66),
    interactive('compare',band([101,98,1659,807],[
      ...trials, piece('pairs',[1406,105,1635,428],.052,'object'),
      piece('pairs',[1406,482,1635,788],.095,'object')
    ])),
    item('pairs',[99,823,1400,904],.362,'text')
  ]},
  {name:'Learning to Grasp with Soft Fingertips',dye:9,rows:[
    item('learning',[99,112,1468,211],0,'title'),
    item('learning',[99,262,917,577],.067,'text'),
    band([1046,231,1676,522],[
      piece('learning',[1046,238,1379,524],.089,'left'),
      piece('learning',[1379,238,1676,524],.164,'right')
    ],.86),
    item('learning',[99,587,917,870],.195,'text'),
    band([1046,574,1676,881],[
      piece('learning',[1046,574,1379,882],.217,'up'),
      piece('learning',[1379,574,1676,882],.264,'up')
    ],.86),
    item('learning',[99,904,1737,989],.374,'text')
  ]}
]
// Momo · keep the individual plates at Canva resolution. A band is also
// a reading group on narrow screens. Never sample a neighbouring board.
const momoStart=boards.length+3
const M='momo-cover', C='momo-context', R='momo-research', A='momo-cast'
const B='momo-build', F='momo-flow', E='momo-extras'
const cast = [[246,507,.145],[507,703,.232],[703,989,.32]].map(([y,Y,t])=>
  interactive('avatar',band([926,y,1730,Y],[
    piece(A,[926,y,1234,Y],t,'character'),
    piece(A,[1234,y,1730,Y],t+.05,'text')
  ])))
const flow = {
  head: item(F,[100,112,806,214],0,'title',.9),
  list: band([116,323,405,980],[
    piece(F,[116,323,405,376],.04,'text'),
    piece(F,[116,376,405,876],.035,'phone'),
    piece(F,[116,876,405,980],.072,'text')
  ],.56),
  first: piece(F,[405,600,461,658],.075,'trace'),
  forget: band([439,490,797,829],[
    piece(F,[461,490,797,766],.091,'screen'),
    piece(F,[439,766,797,829],.125,'text')
  ],.75),
  fork: piece(F,[797,420,888,837],.133,'trace'),
  restore: piece(F,[888,245,1114,659],.172,'phone'),
  link: piece(F,[1114,433,1262,474],.20,'trace'),
  restored: piece(F,[1262,318,1605,568],.227,'screen'),
  caption: piece(F,[1188,213,1684,318],.245,'text'),
  return: piece(F,[1262,568,1439,714],.269,'rule'),
  yoga: {...piece(F,[855,698,1087,909],.188,'character'),inset:[33,129,5]},
  press: piece(F,[1082,762,1116,848],.235,'trace'),
  done: piece(F,[1116,714,1418,918],.267,'screen'),
  stage: piece(F,[1418,756,1468,855],.312,'trace'),
  updated: piece(F,[1468,714,1778,918],.342,'screen'),
  direct: piece(F,[806,918,1408,1000],.292,'text'),
  finish: piece(F,[1439,624,1782,714],.362,'text')
}
const features = [0,1].map(i=>{
  const x=i?1070:168, t=.044+i*.16
  return band([x,88,x+690,876],[
    piece(E,[x,88,x+308,622],t,'phone'),
    piece(E,[x+308,325,x+386,391],t+.054,'trace'),
    piece(E,[x+386,88,x+690,622],t+.092,'phone'),
    piece(E,[x,622,x+690,694],t+.129,'lift'),
    piece(E,[x,694,x+690,876],t+.177,'text')
  ])
})
boards.push(
  {name:'Momo: Habit-Forming Assistant',haze:'momo-edge',rows:[
    band([97,86,1277,389],[
      piece('momo-number',[103,86,560,389],0,'number'),
      piece(M,[98,113,1277,224],.047,'title'),
      piece(M,[98,266,690,379],.105,'title')
    ]),
    item(M,[894,270,1790,986],.071,'device'),
    item(M,[101,495,833,553],.174,'reveal'),
    item(M,[101,560,833,803],.216,'text'),
    item(M,[101,834,833,925],.31,'text')
  ]},
  {name:'Should AI intervene in our lives in a “dominant” manner?',haze:'momo-atmosphere',rows:[
    band([96,113,1355,291],[
      piece(C,[96,113,1355,188],0,'title'),
      piece(C,[96,205,524,291],.053,'reveal'),
      piece(C,[524,205,858,291],.098,'title')
    ]),
    item(C,[96,378,896,575],.075,'text'),
    band([113,590,775,950],[
      piece(C,[113,590,490,950],.123,'left'),
      piece(C,[490,590,775,950],.174,'object')
    ],.89),
    band([969,188,1691,610],[
      piece(C,[969,188,1416,610],.207,'object'),
      piece(C,[1416,188,1691,610],.254,'character')
    ],.9),
    item(C,[932,610,1733,662],.265,'lift'),
    item(C,[932,662,1733,935],.32,'text')
  ]},
  {name:'Does forming a habit require constant reminders?',color:'blue',rows:[
    band([97,112,865,384],[
      piece(R,[97,112,865,210],0,'title'),
      piece(R,[97,210,865,302],.045,'title'),
      piece(R,[97,302,527,384],.088,'title')
    ]),
    item(R,[527,337,869,728],.086,'character',.47),
    item(R,[98,678,408,736],.12,'lift',.46),
    item(R,[98,744,781,928],.168,'text'),
    item(R,[892,98,926,982],.077,'rule',0),
    item(R,[969,230,1230,286],.217,'lift',.37),
    item(R,[969,301,1699,544],.246,'text'),
    item(R,[969,676,1295,733],.312,'lift',.46),
    item(R,[969,746,1699,901],.35,'text')
  ]},
  {name:'Choose an avatar',haze:'momo-halo',rows:[
    band([99,45,878,727],[
      {...piece(A,[118,568,574,692],0,'title'),opacity:.636,tint:'momo-halo'},
      piece(A,[632,640,861,689],.14,'text'),
      piece('momo-model',[99,45,878,727],.055,'device')
    ]),
    item(A,[100,774,796,980],.11,'text'),
    item(A,[886,99,916,987],.073,'rule',0),
    item(A,[951,105,1691,198],.087,'title',.93),
    ...cast
  ]},
  {name:'Prototype',haze:'momo-frost',density:.652,rows:[
    item(B,[1715,102,1818,547],0,'side',.58),
    item(B,[82,86,1030,970],.026,'assemble'),
    band([1030,144,1410,650],[
      piece(B,[1030,144,1410,215],.094,'lift'),
      piece(B,[1030,377,1410,477],.104,'up'),
      piece(B,[1030,309,1410,377],.18,'down'),
      piece(B,[1030,215,1410,309],.257,'down'),
      piece(B,[1030,477,1410,650],.294,'text')
    ],.71),
    item(B,[1050,671,1701,730],.306,'reveal'),
    item(B,[1050,730,1701,916],.36,'text')
  ]},
  {name:'Interactive logic',color:'blue',rows:[
    flow.head,flow.list,flow.forget,
    band([405,213,1782,1000],[
      flow.first,flow.fork,flow.restore,flow.link,flow.restored,flow.caption,
      flow.return,flow.yoga,flow.press,flow.done,flow.stage,flow.updated,flow.direct,flow.finish
    ])
  ]},
  {name:'Additional Functions',color:'mint',rows:[
    item(E,[92,880,1009,970],0,'title'),
    features[0],item(E,[944,85,974,858],.129,'rule',0),features[1],
    item(E,[1157,911,1775,959],.392,'text',.94)
  ]}
)

// Picturesque Landscape · Enamel Jewelry Set
// Read the original plates at their native resolution. Each fragment group
// isolates one silhouette, including the soft shadows around its edges.
const enamelStart=boards.length+3
const jewelCover='enamel-cover', sources='enamel-sources', processArt='enamel-process'
const pendant='enamel-pendant', drawings='enamel-designs', samples='enamel-pieces', stillLife='enamel-final'
const silver=(src,rect,cue,angle=0,fragments)=>({
  ...piece(src,rect,cue,'metal'),angle,fragments
})
const jewels=[
  piece('enamel-number',[171,131,764,527],0,'number'),
  silver(jewelCover,[85,274,342,628],.095,-.22),
  silver(jewelCover,[414,213,622,382],.145,.22),
  silver(jewelCover,[354,379,867,671],.19,.128,[
    [354,379,705,416],[354,416,750,473],[354,473,867,671]
  ]),
  silver(jewelCover,[694,72,1098,473],.058,-.31,[
    [694,72,1098,379],[705,379,1098,416],[750,416,1098,473]
  ])
]
const instruments=[
  [[164,372,391,658],[147,669,409,719],[97,737,458,949]],
  [[426,431,832,648],[587,669,692,719],[465,737,815,919]],
  [[948,350,1166,662],[979,669,1060,719],[837,721,1201,938]]
].map(([image,title,caption],i)=>[
  piece(sources,image,.035+i*.078,'object'),
  piece(sources,title,.081+i*.078,'lift'),
  piece(sources,caption,.105+i*.078,'text')
])
const craftSteps=[
  [96,281,435,615],[435,281,825,615],[825,257,1167,615],
  [96,615,486,966],[486,615,762,966],[762,615,1174,966]
].map((rect,i)=>piece(processArt,rect,.047+i*.055,'craft'))
const necklace=[
  {...piece(pendant,[1463,508,1720,885],.051,'sketch'),fragments:[
    [1535,508,1720,651],[1463,651,1720,885]
  ]},
  silver(pendant,[1040,129,1603,651],.123,-Math.PI/6,[
    [1040,129,1603,508],[1040,508,1535,615],[1170,615,1535,651]
  ]),
  piece(pendant,[1040,615,1170,651],.259,'text')
]
const pinDesign=[
  piece(drawings,[100,138,474,334],.04,'sketch'),
  silver(samples,[95,252,794,521],.129,-.11)
]
const dropDesign=[
  piece(drawings,[1403,214,1597,318],.173,'sketch'),
  {...piece(drawings,[1578,292,1765,759],.211,'sketch'),fragments:[
    [1600,292,1765,318],[1578,318,1765,759]
  ]},
  silver(samples,[1404,471,1762,943],.29,.21)
]
const finalPhoto=piece(stillLife,[562,0,1920,863],0,'print')
boards.push(
  {name:'Picturesque Landscape: Enamel Jewelry Set',haze:'enamel-sky',rows:[
    band([1099,111,1822,692],[
      ...[[110,239],[264,381],[425,534],[577,691]].map(([y,Y],i)=>
        piece(jewelCover,[1100,y,1822,Y],.032+i*.053,'title'))
    ]),
    band([84,66,1102,671],jewels),
    item(jewelCover,[98,671,965,725],.21,'reveal'),
    item(jewelCover,[98,731,965,933],.268,'text'),
    item(jewelCover,[1157,731,1813,821],.333,'text',.85)
  ]},
  {name:'Element Parsing',haze:'enamel-mist',rows:[
    item(sources,[103,112,820,217],0,'title',.91),
    ...instruments.map((group,i)=>band([[95,348,458,952],[426,428,838,939],[835,338,1204,945]][i],group)),
    item(sources,[1240,325,1262,982],.22,'rule',0),
    band([1283,324,1807,937],[
      piece(sources,[1373,324,1716,667],.242,'print'),
      piece(sources,[1295,669,1805,715],.305,'lift'),
      piece(sources,[1283,722,1807,937],.364,'text')
    ])
  ]},
  {name:'Manufacturing process',haze:'enamel-wash',rows:[
    item(processArt,[98,110,886,201],0,'title'),
    item(processArt,[98,245,743,281],.045,'text',.88),
    band([96,281,1174,966],craftSteps),
    item(processArt,[1199,656,1813,905],.355,'text')
  ]},
  {name:'Styling design · Necklace',haze:'enamel-cloud',rows:[
    item(pendant,[98,113,720,220],0,'title',.89),
    item(pendant,[99,223,458,301],.052,'reveal',.54),
    band([1033,123,1721,892],necklace),
    item(pendant,[111,392,909,605],.175,'text'),
    item(pendant,[111,633,909,718],.229,'text'),
    item(pendant,[111,742,909,889],.287,'text')
  ]},
  {name:'Styling design · Lapel pin & Earring',haze:'enamel-lake',rows:[
    item(drawings,[99,880,721,986],0,'title',.88),
    item(drawings,[512,133,921,233],.025,'reveal',.57),
    band([92,133,794,521],pinDesign),
    item(drawings,[115,553,804,765],.154,'text'),
    item(drawings,[1077,878,1394,974],.182,'reveal',.47),
    band([1398,204,1774,945],dropDesign),
    item(drawings,[1090,344,1578,549],.273,'text'),
    item(drawings,[974,641,1450,851],.335,'text')
  ]},
  {name:'Overview of final design',color:'mint',rows:[
    interactive('loupe',band(finalPhoto.rect,[finalPhoto])),
    item(stillLife,[210,780,524,874],.188,'text',.61),
    item(stillLife,[639,960,1808,981],.27,'reveal')
  ]}
)

// Horizon Robotics. The connector has a shared source port and three destinations.
// The source artwork includes the two upper routes and a separate lower bend.
const cardsStart=boards.length+3
const titleCard='cards-title', task='cards-context', nodes='cards-branches'
const workspace='cards-workspace', anatomy='cards-anatomy', states='cards-states'
const options='cards-setup', logic='cards-logic', structured='cards-structured'
const flexible='cards-flexible', correction='cards-correction', test='cards-test'
const network=band([112,246,1880,688],[
  {...piece(nodes,[112,246,792,641],.036,'left'),port:[709,420,792,430]},
  {...piece(nodes,[1140,246,1822,405],.11,'right'),port:[1140,304,1170,325]},
  {...piece(nodes,[1200,467,1880,641],.157,'right'),port:[1200,531,1230,553]},
  piece('cards-wire',[690,294,1236,686],.15,'connect')
])
const statusDiagram=band([102,355,1716,1022],[
  piece('cards-zones',[102,355,397,1022],.068,'left'),
  piece('cards-zones',[405,355,1716,1022],.103,'screen'),
  piece(states,[149,412,1023,484],.131,'text'),
  piece(states,[149,540,480,626],.16,'object'),
  piece(states,[490,486,1053,786],.202,'object'),
  piece(states,[1054,505,1223,842],.249,'reveal'),
  piece(states,[1225,407,1596,714],.288,'right'),
  piece(states,[1225,717,1596,1000],.325,'right'),
  piece(states,[150,790,1022,907],.354,'text')
])
boards.push(
  {name:'Card-based task configuration tool',haze:'cards-horizon',mobileHaze:'cards-glow',rows:[
    item(titleCard,[800,136,1764,536],.268,'text'),
    item(titleCard,[102,572,1033,684],.13,'text'),
    item(titleCard,[104,702,1039,801],.176,'title'),
    item(titleCard,[104,851,1208,948],.224,'title'),
    item('cards-overview',[76,0,1861,826],.032,'reveal')
  ]},
  {name:'Why is a task configuration tool necessary?',color:'blue',rows:[
    band([100,108,874,439],[[108,211],[220,324],[345,439]].map(([y,Y],i)=>
      piece(task,[100,y,874,Y],i*.04,'title')),.94),
    item(task,[100,474,910,647],.129,'text'),
    item(task,[100,668,910,874],.175,'text'),
    item(task,[915,115,1784,382],.218,'text'),
    item(task,[915,425,1790,839],.254,'screen'),
    item(task,[1374,847,1790,895],.331,'reveal',.65)
  ]},
  {name:'Why cards and connections?',haze:'cards-glow',network,rows:[
    item(nodes,[100,107,1319,211],0,'title'),
    network,
    item(nodes,[137,645,614,728],.193,'lift',.79),
    item(nodes,[146,744,736,852],.229,'text'),
    item(nodes,[1061,645,1683,728],.268,'lift',.97),
    item(nodes,[1085,744,1692,884],.303,'text'),
    item(nodes,[128,903,1767,963],.348,'text')
  ]},
  {name:'Workflow',color:'mint',rows:[
    item(workspace,[99,862,535,945],0,'title',.64),
    item(workspace,[142,150,547,259],.055,'text',.92),
    item(workspace,[156,282,553,455],.101,'left',.91),
    item(workspace,[156,481,553,655],.146,'left',.91),
    item(workspace,[156,678,553,823],.19,'left',.91),
    item(workspace,[573,110,1852,830],.205,'screen'),
    item(workspace,[577,833,1824,982],.297,'text')
  ]},
  {name:'Card Design',haze:'momo-frost',rows:[
    item(anatomy,[1720,101,1821,622],0,'side',.72),
    item(anatomy,[100,105,1479,212],.044,'text'),
    item(anatomy,[99,244,290,292],.089,'lift',.31),
    item(anatomy,[100,308,871,750],.117,'text'),
    item(anatomy,[273,777,660,896],.16,'object',.66),
    item(anatomy,[981,241,1586,581],.196,'object',.94),
    item(anatomy,[907,586,1035,634],.246,'lift',.21),
    item(anatomy,[910,649,1680,952],.281,'text')
  ]},
  {name:'Card status transition logic',haze:'cards-corners',rows:[
    item(states,[100,119,756,333],0,'title',.9),
    item(states,[817,148,1674,324],.055,'text'),
    statusDiagram
  ]},
  {name:'Card configuration options',color:'blue',rows:[
    item(options,[116,96,860,499],0,'object'),
    item(options,[953,101,1482,270],.078,'object',.88),
    item(options,[960,279,1464,475],.119,'text',.96),
    item(options,[116,537,636,897],.167,'object',.88),
    // The last letter of “card” extends beneath the neighbouring blue port.
    band([640,616,968,878],[
      piece(options,[640,616,952,712],.203,'text'),
      piece(options,[640,712,968,878],.203,'text')
    ]),
    band([952,537,1473,897],[
      {...piece(options,[952,537,1473,897],.26,'object'),
        fragments:[[952,537,1473,712],[968,712,1473,897]]}
    ],.88),
    item(options,[1475,615,1783,936],.307,'text')
  ]},
  {name:'Line Drawing Logic',color:'mint',rows:[
    item(logic,[102,885,920,985],0,'title'),
    item(logic,[950,98,970,866],.03,'rule',0),
    item(logic,[102,106,438,153],.058,'lift',.62),
    item(logic,[110,181,903,423],.096,'reveal'),
    item(logic,[110,429,903,707],.151,'reveal'),
    item(logic,[986,106,1236,153],.203,'lift',.46),
    item(logic,[987,178,1810,522],.247,'reveal'),
    item(logic,[987,546,1810,905],.305,'reveal')
  ]},
  {name:'Structured Configuration',haze:'cards-gradient',rows:[
    item(structured,[100,110,975,197],0,'title'),
    item(structured,[954,241,1770,360],.073,'text'),
    item(structured,[110,235,954,892],.101,'screen'),
    item(structured,[954,370,1750,500],.158,'text'),
    item(structured,[961,501,1409,878],.209,'object',.76),
    item(structured,[1410,709,1754,869],.274,'text')
  ]},
  {name:'Flexible Configuration',haze:'momo-frost',rows:[
    item(flexible,[1045,111,1820,198],0,'title'),
    item(flexible,[100,260,1042,348],.057,'text'),
    item(flexible,[130,375,1040,479],.1,'text'),
    item(flexible,[110,461,560,656],.145,'reveal'),
    item(flexible,[618,480,1052,718],.194,'reveal'),
    item(flexible,[106,719,1042,775],.237,'text'),
    item(flexible,[1055,243,1834,828],.258,'screen'),
    item(flexible,[1055,828,1834,930],.317,'text')
  ]},
  {name:'Error correction mechanism',haze:'cards-mist',rows:[
    band([1231,648,1745,961],[
      piece(correction,[1510,648,1745,735],0,'title'),
      piece(correction,[1231,753,1745,961],.028,'title')
    ],.74),
    item(correction,[894,100,915,980],.028,'rule',0),
    band([103,103,861,418],[
      piece(correction,[103,103,413,418],.064,'object'),
      piece(correction,[421,103,861,418],.113,'object')
    ]),
    item(correction,[100,431,847,631],.144,'text'),
    item(correction,[99,641,387,977],.18,'left'),
    item(correction,[391,641,866,977],.21,'text'),
    item(correction,[972,111,1378,212],.245,'lift',.82),
    item(correction,[970,214,1412,535],.275,'reveal'),
    item(correction,[1441,103,1766,189],.302,'right'),
    item(correction,[1441,474,1766,554],.322,'right'),
    item(correction,[987,550,1448,678],.356,'text')
  ]},
  {name:'Prototype Testing',color:'blue',rows:[
    item(test,[105,107,870,210],0,'title'),
    item(test,[99,237,487,286],.043,'lift',.59),
    item(test,[100,298,984,509],.085,'text'),
    item(test,[100,514,990,896],.125,'sketch'),
    item(test,[1014,237,1176,286],.175,'lift',.25),
    item(test,[1014,298,1752,573],.222,'text'),
    item(test,[1014,621,1349,671],.272,'lift',.51),
    item(test,[1014,681,1750,892],.319,'text')
  ]}
)

// All gallery coordinates, including the outlines of the non-rectangular
// pieces, live in the author's 1920 x 1080 export space.
const poetryStart=boards.length+3
const portfolioArt=id=>'gallery-'+id
const artPage=(id,rect,cue=0,motion='text',portion=1)=>item(portfolioArt(id),rect,cue,motion,portion)
const paperCut=(id,rect,cue,angle=0)=>({...piece(portfolioArt(id),rect,cue,'leaf'),angle})
const leaf=(id,rect,cue,angle=0,portion=1)=>band(rect,[paperCut(id,rect,cue,angle)],portion)
const sheetsOfPoetry=(src,cols,rows,cue,delay)=>rows.flatMap(([y,Y],i)=>
  cols.map(([x,X],j)=>paperCut(src,[x,y,X,Y],cue+(i*cols.length+j)*delay,(j%2?1:-1)*.095)))
const winterGrid=sheetsOfPoetry('winter',[[103,329],[329,555],[555,783]],[[104,422],[422,743]],.057,.029)
const happyGrid=sheetsOfPoetry('happiness',[[986,1367],[1367,1748]],[[103,372],[372,634],[634,908]],.111,.043)
boards.push(
  {name:'Xinya’s Poetry: Collage Poetry Creation',haze:'gallery-tide',rows:[
    artPage('five',[484,288,925,597],.04,'number',.39),
    band([100,108,952,485],[[108,210],[247,346],[387,485]].map(([y,Y],i)=>
      piece('gallery-poetry',[100,y,952,Y],.048*i,'title'))),
    leaf('poetry',[1160,120,1920,1080],.09,.24,.79),
    artPage('poetry',[98,624,1042,686],.214,'reveal'),
    artPage('poetry',[98,689,1010,933],.288)
  ]},
  {name:'What is collage poetry? Why is collage poetry?',haze:'gallery-dawn',rows:[
    artPage('collage',[99,111,1653,201],0,'title'),
    artPage('collage',[98,253,1153,381],.055),
    artPage('collage',[98,400,1130,546],.09),
    artPage('collage',[98,620,727,958],.142),
    artPage('collage',[764,609,1263,953],.23,'text'),
    band([1252,294,1803,923],[[294,405],[405,512],[512,612],[612,687],[687,764],[764,837],[837,923]]
      .map(([y,Y],i)=>paperCut('collage',[y<612?1252:1263,y,1803,Y],.106+i*.042,(i%2?.22:-.15))))
  ]},
  {name:'Poem of Winter',color:'mint',rows:[
    artPage('winter',[1460,765,1828,969],0,'title',.6),
    artPage('winter',[784,111,1766,288],.035),
    band([103,104,783,743],winterGrid),
    artPage('winter',[1102,299,1752,411],.182),
    leaf('winter',[783,295,1098,742],.206,-.09,.65),
    artPage('winter',[1098,616,1504,739],.243),
    artPage('winter',[1500,425,1581,515],.253,'object',.14),
    leaf('winter',[1583,423,1815,749],.268,.12,.49),
    artPage('winter',[103,773,1431,952],.32)
  ]},
  {name:'Poem of Happiness',haze:'gallery-sky',rows:[
    artPage('happiness',[101,119,656,333],0,'title',.81),
    artPage('happiness',[98,348,929,708],.071),
    band([986,103,1748,908],[...happyGrid.slice(0,5),piece('gallery-happiness',happyGrid[5].rect,.328,'text')]),
    artPage('happiness',[99,735,929,905],.268)
  ]},
  {name:'Poem of Answers',color:'blue',rows:[
    artPage('answers',[98,111,993,220],0,'title'),
    artPage('answers',[99,226,978,470],.05),
    leaf('answers',[100,488,444,964],.107,.12,.61),
    artPage('answers',[446,579,966,959],.158),
    artPage('answers',[1042,194,1755,305],.19),
    band([1141,332,1757,601],[
      piece('gallery-answers',[1141,332,1334,601],.235,'text'),
      ...sheetsOfPoetry('answers',[[1348,1546],[1556,1757]],[[332,601]],.211,.04)
    ]),
    band([1044,622,1753,957],[
      ...sheetsOfPoetry('answers',[[1044,1290],[1306,1549]],[[622,957]],.28,.034),
      piece('gallery-answers',[1560,622,1753,957],.348,'text')
    ])
  ]},
  {name:'Artwork output',haze:'gallery-glow',rows:[
    artPage('output',[100,116,789,218],0,'title',.86),
    artPage('output',[101,261,1770,370],.068),
    leaf('output',[100,385,1373,965],.134,-.06),
    artPage('output',[1380,847,1804,930],.273,'text',.72),
    artPage('output',[104,967,1343,979],.318,'reveal')
  ]}
)
const personalStart=boards.length+3
// Notes use full, pre-designed hover variants. A piece can have a smaller
// pointer target than its visible shadow, or share a plate with other works.
function annotated(id,rect,cue,layer,label,outline,hit,angle=.075){
  const art=paperCut(id,rect,cue,angle)
  art.outline=outline
  art.note={src:portfolioArt(layer),label,hit:hit || outline}
  return band(rect,[art])
}
const openCase=[[0,304],[449,304],[449,545],[511,600],[831,800],[831,853],[610,1070],[0,1070]]
const sleeve=[[449,345],[676,345],[685,304],[945,304],[1204,490],[1305,600],[1305,838],[900,838],[511,600],[449,545]]
const fishEdge=[[80,485],[709,485],[790,604],[790,962],[535,962],[535,925],[80,925]]
const bladeEdge=[[709,485],[1402,485],[1402,697],[790,697],[790,604]]
const inkEdge=[[790,697],[1402,697],[1402,979],[790,979]]
const cityViews=[
  [[824,134,1196,510],'Berkeley · square signs'],
  [[1216,134,1661,510],'Berkeley · intersection'],
  [[257,524,805,952],'San Francisco · blue buildings'],
  [[824,524,1396,952],'San Francisco · murals'],
  [[1411,524,1665,775],'San Francisco · Chinatown']
].map(([rect,name],i)=>annotated('city',rect,.06+i*.046,'captions',name,null,null,(i%2?1:-1)*.054))
boards.push(
  {name:'Personal Art Creation',haze:'gallery-pool',rows:[
    artPage('six',[738,351,1202,663],.035,'number',.37),
    artPage('personal',[99,347,757,466],0,'title',.70),
    artPage('personal',[100,535,1038,656],.065,'title'),
    artPage('personal',[1244,94,1920,864],.107,'print',.84),
    artPage('personal',[1303,867,1874,932],.198),
    artPage('personal',[99,667,1207,835],.258)
  ]},
  {name:'Backdrop design',haze:'gallery-pool-two',rows:[
    artPage('backdrop',[115,879,845,982],0,'title'),
    band([100,99,1345,585],[{...piece('gallery-backdrop',[100,99,1345,585],.075,'screen'),fragments:[[100,99,1345,565],[100,565,1083,585]]}]),
    artPage('backdrop',[124,602,1007,686],.135),
    artPage('backdrop',[124,716,1007,842],.19),
    artPage('backdrop',[1669,465,1758,549],.226,'object',.14),
    band([1083,547,1804,1014],[{...piece('gallery-backdrop',[1083,547,1804,1014],.251,'screen'),fragments:[[1345,547,1804,565],[1083,565,1804,1014]]}])
  ]},
  {name:'Book cover design',haze:'gallery-haze',rows:[
    artPage('titles',[30,0,540,469],0,'left',.69),
    leaf('books',[0,0,1920,1080],.076,.052),
    band([928,35,1605,465],[{...piece('gallery-titles',[928,35,1605,465],.235,'right'),outline:[[928,35],[1605,35],[1605,105],[928,525]]}]),
    band([862,353,1404,793],[{...piece('gallery-titles',[862,353,1404,793],.271,'text'),outline:[[862,566],[1404,230],[1404,793],[862,793]]}])
  ]},
  {name:'CD set design',notes:true,haze:'gallery-sunrise',rows:[
    band([1210,0,1920,797],[{...paperCut('disc',[1210,0,1920,797],0,-.16),
      outline:[[1210,0],[1920,0],[1920,797],[1320,797],[1320,635],[1210,461]]}]),
    artPage('disc',[100,119,751,195],.08),
    artPage('disc',[96,209,266,297],.112,'object',.22),
    band([475,181,895,346],[
      paperCut('disc',[475,232,678,346],.126,-.31),
      paperCut('disc',[752,181,885,302],.156,.26)
    ],.58),
    band([449,304,1305,838],[{...paperCut('disc',[449,304,1305,838],.186,-.155),outline:sleeve}]),
    annotated('disc',[0,304,831,1070],.229,'cdnote','Inside the CD case',openCase,
      [[0,488],[200,343],[455,619],[797,817],[584,1049],[220,818],[0,570]],.12),
    leaf('disc',[798,846,976,966],.273,.22,.28),
    artPage('disc',[1033,919,1740,983],.32)
  ]},
  {name:'Plush Toy Design',color:'mint',rows:[
    artPage('plush',[1086,881,1821,985],0,'title'),
    artPage('plush',[109,100,1196,248],.05),
    leaf('plush',[939,271,1107,453],.125,.17,.26),
    leaf('plush',[950,628,1111,847],.158,-.145,.28),
    artPage('plush',[145,351,340,594],.20,'object',.39),
    artPage('plush',[109,605,464,918],.228,'sketch',.7),
    artPage('plush',[540,605,903,947],.263,'sketch',.7),
    // Paint the pile above both embroidery grids while retaining its entrance cue.
    leaf('toys',[406,237,1028,750],.09,-.11,.92),
    band([1181,138,1798,881],[{...paperCut('plush',[1181,138,1798,881],.293,.071),fragments:[[1196,138,1798,248],[1181,248,1798,881]]}])
  ]},
  {name:'Foil-stamped stamp design',notes:true,haze:'gallery-mist',rows:[
    artPage('stamp',[109,115,1280,218],0,'title'),
    artPage('stamp',[100,242,1780,351],.057),
    artPage('stamp',[100,373,1771,482],.109),
    annotated('stamp',[80,485,790,962],.163,'foil','Blue and silver foil · fish',fishEdge,
      [[91,657],[220,597],[205,558],[326,497],[467,503],[500,565],[567,507],[602,559],[656,555],[682,625],[743,596],[716,704],[776,719],[736,799],[749,856],[655,806],[584,910],[371,893],[178,808],[106,777],[174,714]],-.12),
    annotated('stamp',[709,485,1402,697],.219,'foil','Silver foil · blade',bladeEdge,
      [[759,518],[1075,535],[1157,521],[1196,560],[1294,581],[1378,655],[1366,674],[1197,630],[1127,627],[1113,657],[893,607],[786,548]],.106),
    annotated('stamp',[790,697,1402,979],.259,'foil','Red reflective foil',inkEdge,
      [[814,701],[1310,701],[1324,941],[797,941]],-.064),
    artPage('stamp',[103,925,535,956],.302,'text',.85),
    artPage('stamp',[1406,569,1790,919],.329,'text',.81)
  ]},
  {name:'Illustrations',notes:true,color:'blue',rows:[
    artPage('city',[273,134,805,222],0,'title',.82),
    artPage('city',[275,229,807,512],.047),
    ...cityViews,
    leaf('city',[1411,783,1585,964],.306,.092,.44),
    artPage('city',[1587,782,1669,869],.338,'object',.16)
  ]},
  {name:'Thank you',haze:'gallery-indigo',rows:[
    artPage('thanks',[100,72,321,117],.03,'lift',.45),
    artPage('thanks',[1637,72,1820,117],.072,'lift',.34),
    artPage('thanks',[90,373,490,479],.127,'text',.84),
    artPage('thanks',[90,543,404,651],.184,'text',.68),
    band([100,686,1816,950],[[100,305],[305,476],[476,680],[680,865],[865,1084],[1165,1370],[1370,1619],[1619,1816]]
      .map(([x,X],i)=>piece('gallery-thanks',[x,686,X,950],.08+i*.037,'title'))),
    artPage('thanks',[101,961,1821,980],.36,'reveal')
  ]}
)

const names = ['Cover','Profile and contents','Morphing Hand',...boards.map(b=>b.name)]

// Narrow columns are re-wrapped along whitespace in the original lettering.
// The source pixels stay untouched, including highlights and punctuation.
function textBand(src,width,height,cue,slices) {
  return band([0,0,width,height],slices.map(([x,y,X,Y,left,top])=>({
    ...piece(src,[x,y,X,Y],cue,'text'),place:[left,top]
  })))
}
const mobile = {}
mobile[6]=[boardRows(6)[0],textBand("targets",852,120,0.045,[[108,226,193,251,0,0],[212,226,261,251,102,0],[281,226,449,251,168,0],[469,226,582,251,353,0],[607,226,620,251,483,0],[641,226,809,251,513,0],[830,226,895,251,698,0],[915,226,1082,251,0,40],[1103,226,1134,251,184,40],[1154,226,1289,251,232,40],[1309,226,1439,251,384,40],[109,266,175,290,531,40],[195,266,415,290,614,40],[435,266,467,290,0,80],[486,266,636,290,49,80],[657,266,741,290,216,80],[760,266,877,290,317,80],[898,266,1066,290,451,80],[1086,266,1216,290,636,80]]),...boardRows(6).slice(2)]
mobile[7]=[boardRows(7)[0],textBand("sensory",852,120,0.045,[[108,226,193,251,0,0],[212,226,261,251,102,0],[281,226,449,251,168,0],[469,226,582,251,353,0],[607,226,620,251,483,0],[641,226,809,251,513,0],[830,226,895,251,698,0],[915,226,1082,251,0,40],[1103,226,1134,251,184,40],[1154,226,1289,251,232,40],[1309,226,1439,251,384,40],[109,266,175,290,531,40],[195,266,415,290,614,40],[435,266,467,290,0,80],[486,266,636,290,49,80],[657,266,741,290,216,80],[760,266,877,290,317,80],[898,266,1066,290,451,80],[1086,266,1216,290,636,80]]),...boardRows(7).slice(2)]
mobile[9]=[...boardRows(9).slice(0,2),textBand("editor",571,416,0.196,[[1487,113,1511,128,0,0],[1526,113,1590,128,38,0],[1605,113,1629,128,116,0],[1644,113,1772,128,154,0],[1487,142,1524,161,296,0],[1539,142,1655,161,347,0],[1669,142,1707,161,477,0],[1487,171,1641,186,0,32],[1656,171,1680,186,168,32],[1487,200,1651,219,206,32],[1669,200,1746,219,384,32],[1487,229,1537,248,475,32],[1552,229,1654,248,0,64],[1670,229,1759,248,116,64],[1487,258,1538,276,219,64],[1553,258,1576,276,284,64],[1592,258,1641,276,321,64],[1657,258,1729,276,384,64],[1748,258,1759,276,470,64],[1487,286,1537,306,495,64],[1552,286,1668,306,0,96],[1682,286,1694,306,130,96],[1708,286,1785,306,156,96],[1488,315,1590,335,247,96],[1604,315,1694,335,363,96],[1487,344,1612,360,0,128],[1487,374,1510,389,139,128],[1526,374,1563,389,176,128],[1578,374,1655,389,227,128],[1670,374,1708,389,318,128],[1487,403,1641,422,370,128],[1656,403,1681,422,538,128],[1696,403,1746,422,0,160],[1487,432,1589,451,64,160],[1604,432,1664,451,180,160],[1487,461,1615,480,254,160],[1632,461,1745,480,396,160],[1487,490,1576,509,0,192],[1591,490,1667,509,103,192],[1683,490,1756,509,193,192],[1488,519,1524,538,280,192],[1539,519,1589,538,330,192],[1606,519,1716,538,394,192],[1735,519,1772,538,518,192],[1487,548,1524,563,0,224],[1539,548,1615,563,51,224],[1631,548,1654,563,141,224],[1670,548,1694,563,178,224],[1709,548,1772,563,216,224],[1487,577,1524,595,293,224],[1539,577,1589,595,344,224],[1604,577,1690,595,408,224],[1487,606,1589,625,0,256],[1604,606,1655,625,116,256],[1670,606,1693,625,181,256],[1710,606,1733,625,218,256],[1487,635,1641,654,255,256],[1656,635,1716,654,423,256],[1735,635,1759,654,497,256],[1487,664,1602,683,0,288],[1619,664,1680,683,129,288],[1695,664,1771,683,204,288],[1487,693,1550,712,294,288],[1566,693,1654,712,371,288],[1670,693,1693,712,473,288],[1709,693,1798,712,0,320],[1487,722,1547,737,103,320],[1565,722,1615,737,177,320],[1631,722,1680,737,241,320],[1695,722,1746,737,304,320],[1487,751,1563,770,369,320],[1579,751,1681,770,459,320],[1696,751,1785,770,0,352],[1487,780,1511,799,103,352],[1526,780,1654,799,141,352],[1670,780,1720,799,283,352],[1735,780,1758,799,347,352],[1487,809,1524,824,384,352],[1539,809,1641,824,435,352],[1657,809,1759,824,0,384],[1487,838,1576,857,116,384],[1593,838,1706,857,219,384],[1722,838,1759,857,346,384],[1487,867,1550,886,397,384],[1565,867,1638,886,474,384]])]
mobile[15]=[boardRows(15)[0],
  band([0,0,782,321],[
    {...piece('pairs',[1406,105,1635,428],.052,'object'),place:[75,0]},
    {...piece('pairs',[1406,482,1635,788],.095,'object'),place:[475,17]}
  ],1,.018),
  ...[0,1,2].map(i=>band([0,0,810,346],[
    {...trials[i*3],place:[0,0]},
    {...trials[i*3+1],place:[412,0]},
    {...trials[i*3+2],place:[210,304]}
  ],1,.026)),
  textBand("pairs",746,105,0.362,[[110,836,165,857,0,0],[183,836,209,857,72,0],[227,836,268,857,115,0],[285,836,401,857,173,0],[417,836,503,857,306,0],[521,836,547,857,409,0],[565,836,606,857,452,0],[624,836,690,857,510,0],[711,836,753,857,593,0],[770,836,797,857,652,0],[814,836,856,857,696,0],[873,836,988,857,0,35],[1005,836,1135,857,132,35],[1152,836,1223,857,279,35],[1241,836,1337,857,367,35],[1358,836,1384,857,480,35],[109,869,194,890,523,35],[212,869,268,890,625,35],[285,869,342,890,0,70],[359,869,458,890,74,70],[475,869,532,890,190,70],[550,869,620,890,264,70],[638,869,749,890,351,70]])]
mobile[16]=[...boardRows(16).slice(0,-1),textBand("learning",794,144,0.374,[[108,916,147,938,0,0],[168,916,195,938,56,0],[212,916,254,938,100,0],[271,916,368,938,159,0],[388,916,401,938,273,0],[416,916,489,938,303,0],[506,916,562,938,393,0],[579,916,607,938,466,0],[624,916,694,938,511,0],[711,916,738,938,598,0],[756,916,798,938,642,0],[814,916,842,938,701,0],[858,916,959,938,0,36],[975,916,989,938,118,36],[1004,916,1194,938,149,36],[1210,916,1311,938,356,36],[1328,916,1384,938,474,36],[1401,916,1516,938,547,36],[1534,916,1576,938,679,36],[109,949,152,971,738,36],[168,949,268,971,0,72],[285,949,400,971,117,72],[417,949,504,971,249,72],[520,949,632,971,353,72],[651,949,695,971,482,72],[711,949,856,971,543,72],[873,949,915,971,705,72],[932,949,958,971,764,72],[976,949,1018,971,0,108],[1034,949,1179,971,59,108],[1195,949,1312,971,221,108],[1328,949,1414,971,355,108],[1431,949,1474,971,458,108],[1490,949,1546,971,518,108],[1563,949,1719,971,591,108]])]
function boardRows(n){return boards[n-4].rows}


// Store mobile variants on their board so adding a chapter cannot shift
// phone-only content onto a different spread.
const relocate=(part,x,y)=>({...part,place:[x,y]})
function narrow(source,layout) {
  const page=boards.find(b=>b.rows.some(r=>r.parts.some(p=>p.src===source)))
  page.narrow=layout(page.rows)
}
narrow(M,r=>[...r.slice(0,3),
  textBand(M,607,271,0.216,[[109,572,604,609,0,0],[624,572,739,609,0,39],[112,611,519,648,133,39],[538,611,807,648,0,78],[110,650,397,687,272,78],[418,650,774,687,0,117],[109,689,329,726,374,117],[348,689,723,726,0,156],[110,728,689,765,0,195],[110,767,222,804,0,234]]),
  textBand(M,607,115,0.31,[[109,847,616,884,0,0],[641,847,756,884,0,39],[109,886,445,923,133,39],[469,886,770,923,0,78]])
])
narrow(C,r=>[r[0],item(C,[98,383,503,430],.073,'lift',.73),
  textBand(C,526,229,0.09,[[108,440,533,471,0,0],[550,440,884,471,0,33],[109,473,225,504,349,33],[241,473,709,504,0,66],[726,473,808,504,0,99],[110,506,371,537,97,99],[389,506,826,537,0,132],[109,539,573,570,0,165],[593,539,636,570,479,165],[653,539,734,570,0,198]]),
  r[2],r[3],{...r[4],rect:[932,610,1347,662],portion:.76},
  textBand(C,526,394,0.32,[[944,671,1397,702,0,0],[1413,671,1601,702,0,33],[943,704,1249,735,203,33],[1266,704,1719,735,0,66],[943,737,1411,768,0,99],[1428,737,1719,768,0,132],[943,770,1132,801,306,132],[1150,770,1616,801,0,165],[1634,770,1690,801,0,198],[943,803,1293,834,71,198],[1310,803,1690,834,0,231],[943,836,1043,867,395,231],[1061,836,1558,867,0,264],[943,869,1381,900,0,297],[1399,869,1719,900,0,330],[943,902,1088,933,335,330],[1105,902,1333,933,0,363]])
])
narrow(R,r=>[r[0],{...r[1],align:.48},r[2],
  textBand(R,510,229,0.168,[[109,753,430,784,0,0],[447,753,766,784,0,33],[109,786,282,817,322,33],[300,786,650,817,0,66],[109,819,253,850,365,66],[271,819,738,850,0,99],[109,852,489,883,0,132],[506,852,738,883,0,165],[109,885,313,916,247,165],[330,885,411,916,0,198]]),r[5],
  textBand(R,510,328,0.246,[[981,315,1405,346,0,0],[1422,315,1684,346,0,33],[981,348,1213,379,277,33],[1230,348,1625,379,0,66],[981,381,1430,412,0,99],[1451,381,1655,412,0,132],[981,414,1258,445,219,132],[1275,414,1650,445,0,165],[981,447,1096,478,390,165],[1113,447,1610,478,0,198],[1627,447,1669,478,0,231],[981,480,1301,511,57,231],[1319,480,1639,511,0,264],[981,513,1111,544,335,264],[1128,513,1327,544,0,297]]),r[7],
  textBand(R,510,163,0.35,[[981,759,1302,790,0,0],[1319,759,1609,790,0,33],[981,792,1140,823,305,33],[1157,792,1639,823,0,66],[982,825,1492,856,0,99],[1510,825,1579,856,0,132],[981,858,1273,889,84,132]])
])
narrow(A,r=>[r[0],item(A,[100,774,796,798],.09,'reveal'),
  textBand(A,520,229,0.11,[[110,813,561,844,0,0],[579,813,738,844,0,33],[109,846,414,877,174,33],[432,846,782,877,0,66],[109,879,210,910,365,66],[227,879,694,910,0,99],[712,879,768,910,0,132],[109,912,473,943,71,132],[491,912,738,943,0,165],[109,945,357,976,262,165],[374,945,632,976,0,198]]),r[3],
  band([0,0,586,261],[{...piece(A,[926,246,1234,507],0.145,"character"),place:[0,50],size:.62},
    ...textBand(A,379,130,0.175,[[1250,371,1541,402,0,0],[1558,371,1719,402,0,33],[1250,404,1439,435,176,33],[1456,404,1630,435,0,66],[1249,437,1464,468,0,99]]).parts.map(p=>relocate(p,203+p.place[0],65+p.place[1]))]),
  band([0,0,586,196],[{...piece(A,[926,507,1234,703],0.232,"character"),place:[0,37],size:.62},
    ...textBand(A,379,163,0.262,[[1250,570,1596,601,0,0],[1618,570,1643,601,0,33],[1250,603,1469,634,40,33],[1485,603,1702,634,0,66],[1249,636,1336,667,232,66],[1355,636,1704,667,0,99],[1251,669,1523,700,0,132]]).parts.map(p=>relocate(p,203+p.place[0],16+p.place[1]))]),
  band([0,0,586,286],[{...piece(A,[926,703,1234,989],0.32,"character"),place:[0,54],size:.62},
    ...textBand(A,379,163,0.35,[[1246,801,1582,832,0,0],[1599,801,1700,832,0,33],[1247,834,1495,865,116,33],[1511,834,1656,865,0,66],[1248,867,1362,898,160,66],[1380,867,1700,898,0,99],[1247,900,1358,931,0,132]]).parts.map(p=>relocate(p,203+p.place[0],61+p.place[1]))])
])
narrow(B,r=>[r[0],r[1],{...r[2],align:.5},r[3],
  textBand(B,501,196,0.36,[[1065,746,1503,777,0,0],[1520,746,1635,777,0,33],[1065,779,1415,810,130,33],[1431,779,1592,810,0,66],[1065,812,1382,843,176,66],[1403,812,1576,843,0,99],[1065,845,1370,876,188,99],[1389,845,1577,876,0,132],[1066,878,1298,909,203,132],[1315,878,1646,909,0,165]])
])
// The two alternate routes are shown one below the other on phones.
narrow(F,()=>[
  flow.head,
  {...band([0,0,289,553],[relocate(flow.list.parts[0],0,0),relocate(flow.list.parts[1],0,53)],.61),align:.5},
  {...item(F,[113,876,405,980],.072,'text',.74),align:.5},
  band([0,0,358,339],[relocate(flow.forget.parts[0],22,0),relocate(flow.forget.parts[1],0,276)],.91),
  band([0,0,724,414],[
    relocate(flow.restore,0,0),relocate(flow.link,227,182),relocate(flow.restored,377,83)
  ]),
  textBand(F,380,118,0.245,[[1204,222,1543,244,0,0],[1555,222,1670,244,0,24],[1205,246,1436,268,126,24],[1449,246,1607,268,0,48],[1205,270,1341,292,169,48],[1354,270,1660,292,0,72],[1204,294,1246,316,317,72],[1258,294,1466,316,0,96]]),
  band([0,0,568,211],[
    relocate(flow.yoga,0,0),relocate(flow.press,227,68),relocate(flow.done,264,7)
  ]),
  textBand(F,380,118,0.292,[[821,928,1199,950,0,0],[1214,928,1393,950,0,24],[821,952,1010,974,190,24],[1023,952,1393,974,0,48],[821,976,1180,998,0,72],[1193,976,1262,998,0,96]]),
  band([0,0,343,294],[relocate(flow.updated,0,0),relocate(flow.finish,0,204)],.87)
])

// Keep instrument labels with their photos and present the casting steps
// in their numbered order on narrow screens.
const centerRow=(row,align=.5)=>({...row,align})
const arrange=(p,x,y,size=1)=>({...relocate(p,x,y),size})
narrow(jewelCover,r=>[
  centerRow({...r[0],portion:.82},1), r[1],r[2],textBand(jewelCover,607,270,0.265,[[110,741,705,777,0,0],[726,741,946,777,0,39],[110,780,346,816,238,39],[366,780,912,816,0,78],[109,819,603,855,0,117],[623,819,928,855,0,156],[109,858,239,894,323,156],[263,858,398,894,471,156],[417,858,912,894,0,195],[109,897,158,933,513,195],[178,897,290,933,0,234]]),centerRow(r[4],1)
])
narrow(sources,r=>[r[0],
  ...instruments.map(([picture,label,caption],i)=>{
    const scale=[.8,.47,.78][i]
    const [x,y,X,Y]=picture.rect
    return band([0,0,596,279],[
      arrange(picture,100-(X-x)*scale/2,139-(Y-y)*scale/2,scale),
      arrange(label,405-(label.rect[2]-label.rect[0])/2,12),
      arrange(caption,405-(caption.rect[2]-caption.rect[0])/2,68)
    ],1,.018)
  }),r[5]
])
narrow(processArt,r=>[
  r[0],r[1],
  ...[0,2,4].map(j=>band([0,0,785,353],craftSteps.slice(j,j+2).map((p,i)=>{
    const w=p.rect[2]-p.rect[0]
    const scale=Math.min(1,376/w)
    return arrange(p,i*400+(382-w*scale)/2,0,scale)
  }),1,.014)), r[3]
])
narrow(pendant,r=>[r[0],r[1],centerRow({...r[2],portion:.9}),textBand(pendant,552,294,0.175,[[124,405,658,435,0,0],[678,405,893,435,0,33],[149,438,368,468,230,33],[386,438,765,468,0,66],[149,471,662,501,0,99],[678,471,867,501,0,132],[149,504,397,534,204,132],[414,504,896,534,0,165],[149,537,618,567,0,198],[635,537,793,567,0,231],[149,570,442,600,173,231],[458,570,584,600,0,264]]),
  textBand(pendant,552,96,0.229,[[124,646,645,676,0,0],[664,646,897,676,0,33],[149,679,441,709,248,33],[459,679,849,709,0,66]]),
  textBand(pendant,552,195,0.287,[[124,755,676,785,0,0],[694,755,896,785,0,33],[150,788,442,818,217,33],[458,788,867,818,0,66],[150,821,192,851,424,66],[208,821,677,851,0,99],[693,821,882,851,0,132],[150,854,441,884,204,132],[458,854,555,884,0,165]])])
narrow(drawings,r=>[r[0],r[1],centerRow(r[2]),textBand(drawings,594,231,0.154,[[129,567,651,603,0,0],[159,606,685,642,0,39],[705,606,754,642,543,39],[157,645,565,681,0,78],[585,645,788,681,0,117],[157,684,429,720,220,117],[448,684,753,720,0,156],[156,723,410,759,322,156],[432,723,526,759,0,195]]),r[4],
  band([0,0,616,415],[
    arrange(dropDesign[0],10,119,.87),
    arrange(dropDesign[1],190,22,.825),
    arrange(dropDesign[2],314,10,.84)
  ]),r[6],r[7]
])
narrow(stillLife,r=>[
  centerRow(r[1],1),r[0],r[2],
  band([0,0,920,454],[
    arrange(piece(stillLife,[647,332,1095,780],.183,'print'),0,0),
    arrange(piece(stillLife,[1427,341,1875,789],.252,'print'),472,0)
  ],1,.009)
])

// Keep all three endpoints in the same mobile coordinate space as the source.
// Reassemble wide captions at word boundaries instead of shrinking the page.
narrow(titleCard,r=>[r[4],r[1],r[2],r[3],r[0]])
narrow(task,r=>[r[0],textBand(task,618,198,0.129,[[109,478,724,511,0,0],[741,478,871,511,0,33],[109,511,474,544,143,33],[491,511,812,544,0,66],[109,544,343,577,334,66],[359,544,856,577,0,99],[109,577,176,610,510,99],[197,577,782,610,0,132],[799,577,900,610,0,165],[110,610,514,643,114,165]]),
  textBand(task,618,264,0.175,[[109,676,709,709,0,0],[726,676,885,709,0,33],[108,709,445,742,172,33],[461,709,898,742,0,66],[109,742,151,775,450,66],[168,742,724,775,0,99],[740,742,855,775,0,132],[109,775,548,808,128,132],[565,775,841,808,0,165],[109,808,415,841,289,165],[432,808,827,841,0,198],[109,841,253,870,408,198],[271,841,426,870,0,231]]),
  textBand(task,618,363,0.218,[[924,118,1537,151,0,0],[1554,118,1757,151,0,33],[924,151,1273,184,216,33],[1291,151,1681,184,0,66],[923,184,1054,217,403,66],[1070,184,1611,217,0,99],[1629,184,1699,217,0,132],[923,217,1435,250,83,132],[1452,217,1769,250,0,165],[922,250,1127,283,330,165],[1143,250,1758,283,0,198],[924,283,1464,316,0,231],[1481,283,1744,316,0,264],[924,316,1200,349,276,264],[1218,316,1641,349,0,297],[923,349,1098,377,436,297],[1115,349,1270,377,0,330]]),r[4],centerRow(r[5],1)])
narrow(nodes,r=>[...r.slice(0,6),
  textBand(nodes,510,168,0.348,[[136,909,643,933,0,0],[656,909,1089,933,0,24],[1101,909,1587,933,0,48],[1599,909,1757,933,0,72],[136,933,441,957,167,72],[454,933,919,957,0,96],[931,933,1428,957,0,120],[1440,933,1669,957,0,144]])])
narrow(workspace,r=>[r[0],r[1],...r.slice(2,5).map(p=>centerRow({...p,portion:.77},.48)),r[5],
  textBand(workspace,610,264,0.297,[[590,838,1160,871,0,0],[1178,838,1705,871,0,33],[590,871,1132,904,0,66],[1149,871,1204,904,555,66],[1223,871,1808,904,0,99],[591,904,1117,937,0,132],[1134,904,1205,937,539,132],[1222,904,1774,937,0,165],[591,937,1073,968,0,198],[1089,937,1363,968,0,231]]),
  item(workspace,[585,968,1817,975],.32,'reveal')])
narrow(anatomy,r=>[r[0],textBand(anatomy,618,198,0.044,[[110,109,635,142,0,0],[653,109,1204,142,0,33],[1226,109,1469,142,0,66],[109,142,445,175,256,66],[462,142,1060,175,0,99],[1079,142,1428,175,0,132],[110,175,327,208,362,132],[344,175,808,208,0,165]]),r[2],
  textBand(anatomy,618,528,0.117,[[109,314,679,347,0,0],[697,314,855,347,0,33],[109,347,459,380,171,33],[477,347,827,380,0,66],[109,380,342,413,363,66],[359,380,841,413,0,99],[109,413,680,446,0,132],[696,413,812,446,0,165],[109,446,533,479,129,165],[549,446,840,479,0,198],[109,479,327,512,304,198],[345,479,812,512,0,231],[109,512,206,545,480,231],[227,512,279,545,0,264],[109,545,606,578,65,264],[623,545,665,578,575,264],[682,545,827,578,0,297],[110,578,458,611,158,297],[476,578,573,611,519,297],[594,578,841,611,0,330],[109,611,416,644,260,330],[432,611,783,644,0,363],[109,644,327,677,364,363],[344,644,856,677,0,396],[109,677,607,710,0,429],[623,677,855,710,0,462],[109,710,460,743,245,462],[476,710,632,743,0,495]]),
  centerRow(r[4]),r[6],centerRow(r[5]),
  textBand(anatomy,618,330,0.281,[[920,656,1535,689,0,0],[1552,656,1652,689,0,33],[921,689,1417,722,113,33],[1435,689,1579,722,0,66],[921,722,1286,755,157,66],[1301,722,1668,755,0,99],[921,755,1153,788,380,99],[1171,755,1668,788,0,132],[921,788,962,821,510,132],[980,788,1282,821,0,165],[921,821,1183,854,315,165],[1199,821,1638,854,0,198],[921,854,1446,887,0,231],[1464,854,1623,887,0,264],[921,887,1315,920,172,264],[1332,887,1623,920,0,297],[921,920,988,947,304,297]])])
narrow(states,r=>[r[0],
  textBand(states,618,231,0.055,[[825,155,1426,188,0,0],[1444,155,1631,188,0,33],[827,188,1207,221,200,33],[1224,188,1525,221,0,66],[827,221,971,254,314,66],[989,221,1588,254,0,99],[1605,221,1647,254,0,132],[827,254,1335,287,55,132],[1356,254,1397,287,576,132],[1413,254,1663,287,0,165],[827,287,1118,320,263,165],[1135,287,1496,320,0,198]]),
  textBand(states,460,96,0.131,[[164,429,582,453,0,0],[593,429,1000,453,0,24],[165,453,571,477,0,48],[583,453,1008,477,0,72]]),
  band([102,355,1716,1022],[
    ...statusDiagram.parts.slice(0,2),...statusDiagram.parts.slice(3,6),
    piece(states,[1225,407,1596,630],.288,'right'),
    piece(states,[1225,717,1596,922],.325,'right')
  ]),
  textBand(states,460,168,0.354,[[165,801,614,825,0,0],[626,801,1011,825,0,24],[165,825,218,849,394,24],[230,825,636,849,0,48],[648,825,1000,849,0,72],[165,849,229,873,361,72],[240,849,657,873,0,96],[669,849,965,873,0,120],[165,873,279,897,305,120],[294,873,740,897,0,144]]),
  item(states,[1232,630,1576,714],.364,'text',.76),
  item(states,[1232,922,1576,1000],.382,'text',.76)])
narrow(options,r=>[r[0],centerRow(r[1]),r[2],centerRow(r[3]),
  textBand(options,564,155,0.203,[[649,625,923,656,0,0],[648,656,919,687,286,0],[648,687,895,718,0,31],[648,718,895,749,259,31],[911,718,965,749,0,62],[649,749,950,780,66,62],[648,780,767,811,379,62],[786,780,937,811,0,93],[647,811,895,842,163,93],[648,842,770,873,423,93],[787,842,933,873,0,124]]),centerRow(r[5]),
  textBand(options,564,155,0.307,[[1482,625,1715,656,0,0],[1483,656,1633,687,245,0],[1482,687,1743,718,0,31],[1482,718,1771,749,273,31],[1482,749,1716,780,0,62],[1482,780,1744,811,246,62],[1482,811,1743,842,0,93],[1482,842,1716,873,273,93],[1483,873,1743,904,0,124],[1483,904,1767,935,272,124]])])
narrow(logic,r=>[r[0],r[2],
  item(logic,[108,180,372,269],.091,'object',.55),
  textBand(logic,443,72,0.096,[[130,274,553,298,0,0],[566,274,809,298,0,24],[131,298,289,322,252,24],[300,298,657,322,0,48]]),
  item(logic,[110,330,904,417],.123,'reveal'),
  item(logic,[110,430,904,513],.154,'reveal'),
  textBand(logic,443,96,0.151,[[130,514,564,538,0,0],[577,514,871,538,0,24],[131,538,193,562,303,24],[205,538,638,562,0,48],[650,538,819,562,0,72],[131,562,286,586,178,72]]),
  item(logic,[110,588,904,670],.169,'reveal'),
  item(logic,[124,671,655,702],.181,'text'),r[5],
  textBand(logic,443,96,0.247,[[999,186,1359,210,0,0],[1370,186,1443,210,369,0],[1455,186,1698,210,0,24],[999,210,1115,234,252,24],[1127,210,1497,234,0,48],[1508,210,1740,234,0,72],[999,234,1059,258,241,72]]),
  centerRow(item(logic,[987,264,1501,521],.256,'object',.95)),
  item(logic,[1504,285,1811,396],.277,'text',.73),
  item(logic,[987,543,1811,807],.305,'reveal'),
  textBand(logic,443,144,0.305,[[1000,807,1432,831,0,0],[1445,807,1772,831,0,24],[999,831,1083,855,336,24],[1094,831,1474,855,0,48],[1487,831,1538,855,389,48],[1551,831,1783,855,0,72],[1000,855,1199,879,241,72],[1211,855,1645,879,0,96],[1657,855,1772,879,0,120],[999,879,1080,902,124,120]])])
narrow(structured,r=>[r[0],r[1],r[2],
  textBand(structured,463,216,0.158,[[967,377,1411,401,0,0],[1423,377,1716,401,0,24],[966,401,1061,425,302,24],[1073,401,1507,425,0,48],[1519,401,1729,425,0,72],[967,425,1157,449,219,72],[1168,425,1602,449,0,96],[1614,425,1740,449,0,120],[968,449,1284,473,135,120],[1296,449,1716,473,0,144],[967,473,1336,497,0,168],[1349,473,1432,497,378,168],[1445,473,1705,497,0,192]]),centerRow(r[4]),
  textBand(structured,463,96,0.274,[[1414,715,1741,739,0,0],[1414,739,1444,763,336,0],[1456,739,1624,763,0,24],[1414,763,1635,787,177,24],[1647,763,1741,787,0,48],[1414,787,1678,811,103,48],[1414,811,1486,835,376,48],[1499,811,1730,835,0,72],[1414,835,1484,859,240,72]])])
narrow(flexible,r=>[r[0],r[1],
  textBand(flexible,463,167,0.1,[[140,384,573,408,0,0],[584,384,1028,408,0,24],[150,408,563,432,0,48],[575,408,1029,432,0,72],[394,432,806,456,0,96],[818,432,1026,479,0,120]]),centerRow({...r[3],portion:.84}),centerRow({...r[4],portion:.84}),
  textBand(flexible,463,96,0.237,[[117,721,573,745,0,0],[585,721,1029,745,0,24],[128,745,573,769,0,48],[585,745,1026,769,0,72]]),r[6],
  textBand(flexible,463,120,0.317,[[1064,829,1498,853,0,0],[1510,829,1771,853,0,24],[1065,853,1254,877,270,24],[1266,853,1697,877,0,48],[1065,877,1519,901,0,72],[1531,877,1805,901,0,96],[1065,901,1201,925,283,96]])])
narrow(correction,r=>[centerRow(r[0],1),r[2],
  textBand(correction,612,231,0.144,[[109,435,691,468,0,0],[708,435,748,468,0,33],[109,468,505,501,53,33],[523,468,834,501,0,66],[109,501,291,534,324,66],[309,501,806,534,0,99],[109,534,177,567,510,99],[194,534,802,567,0,132],[109,567,692,600,0,165],[708,567,806,600,0,198],[109,600,303,627,111,198]]),
  centerRow({...r[4],portion:.55}),r[5],r[6],
  band([966,97,1771,559],[...r[7].parts,...r[8].parts,...r[9].parts]),r[10]])
narrow(test,r=>[r[0],r[1],
  textBand(test,618,264,0.085,[[110,305,723,338,0,0],[740,305,943,338,0,33],[109,338,445,371,216,33],[461,338,855,371,0,66],[109,371,283,404,407,66],[300,371,910,404,0,99],[931,371,973,404,0,132],[110,404,606,437,55,132],[623,404,855,437,0,165],[109,437,459,470,245,165],[476,437,944,470,0,198],[109,470,165,503,481,198],[183,470,323,503,0,231]]),r[3],r[4],
  textBand(test,618,264,0.222,[[1024,305,1507,338,0,0],[1522,305,1727,338,0,33],[1024,338,1418,371,218,33],[1435,338,1713,371,0,66],[1022,371,1271,404,291,66],[1288,371,1684,404,0,99],[1023,404,1179,437,409,99],[1200,404,1713,437,0,132],[1023,437,1080,470,526,132],[1097,437,1135,470,0,165],[1023,470,1507,503,51,165],[1522,470,1742,503,0,198],[1023,503,1315,536,233,198],[1331,503,1727,536,0,231],[1024,536,1193,569,409,231]]),r[6],
  textBand(test,618,231,0.319,[[1024,689,1611,722,0,0],[1627,689,1694,722,0,33],[1023,722,1492,755,80,33],[1509,722,1738,755,0,66],[1022,755,1271,788,242,66],[1287,755,1699,788,0,99],[1023,788,1183,821,425,99],[1200,788,1727,821,0,132],[1023,821,1552,854,0,165],[1568,821,1698,854,0,198],[1023,854,1385,887,143,198]])])

// On narrow screens put the captioned pieces in reading order, keeping each
// hit area coupled to its original image even when the column is scrolling.
narrow('gallery-poetry',r=>[
  band([98,110,960,603],[...r[0].parts,...r[1].parts]),r[3],centerRow(r[2]),
  textBand('gallery-poetry',684,312,0.288,[[108,694,757,733,0,0],[777,694,999,733,0,39],[110,733,467,772,237,39],[486,733,758,772,0,78],[109,772,364,811,287,78],[383,772,879,811,0,117],[109,811,278,850,511,117],[298,811,912,850,0,156],[931,811,998,850,0,195],[109,850,637,889,82,195],[658,850,963,889,0,234],[109,889,466,925,320,234],[487,889,633,925,0,273]])])
narrow('gallery-collage',r=>[
  band([0,0,804,208],[
    arrange(piece('gallery-collage',[99,111,890,201],0,'title'),0,0),
    arrange(piece('gallery-collage',[890,111,1653,201],.047,'title'),0,103)
  ]),artPage('collage',[98,253,1153,273],.052,'reveal'),
  textBand('gallery-collage',606,165,0.055,[[109,275,694,308,0,0],[711,275,1116,308,0,33],[109,308,592,341,0,66],[608,308,1136,341,0,99],[109,341,122,374,541,99],[139,341,353,374,0,132]]),textBand('gallery-collage',606,198,0.09,[[109,407,708,440,0,0],[726,407,1120,440,0,33],[109,440,195,473,407,33],[211,440,797,473,0,66],[814,440,1018,473,0,99],[109,473,490,506,217,99],[505,473,1077,506,0,132],[109,506,411,539,0,165]]),r[3],centerRow({...r[5],portion:.89}),r[4]])
narrow('gallery-winter',r=>[
  centerRow(r[0],1),textBand('gallery-winter',606,231,0.035,[[789,118,1374,151,0,0],[1392,118,1590,151,0,33],[789,151,1169,184,211,33],[1186,151,1756,184,0,66],[789,184,1345,217,0,99],[1361,184,1741,217,0,132],[789,217,933,250,393,132],[951,217,1506,250,0,165],[1524,217,1667,250,0,198],[789,250,944,283,156,198]]),r[2],r[3],
  band([0,0,644,443],[
    arrange(r[4].parts[0],0,0),arrange(r[7].parts[0],406,104),
    arrange(r[6].parts[0],319,90)
  ]),r[5],textBand('gallery-winter',606,363,0.32,[[115,781,652,814,0,0],[674,781,1257,814,0,33],[1274,781,1405,814,0,66],[115,814,564,847,144,66],[585,814,1137,847,0,99],[1159,814,1419,847,0,132],[115,847,435,880,273,132],[453,847,936,880,0,165],[952,847,1347,880,0,198],[115,880,216,913,408,198],[232,880,828,913,0,231],[850,880,1332,913,0,264],[114,913,671,946,0,297],[688,913,1034,946,0,330]])])
narrow('gallery-happiness',r=>[
  r[0],artPage('happiness',[98,348,929,372],.054,'reveal'),
  textBand('gallery-happiness',606,429,0.07,[[109,378,650,411,0,0],[668,378,881,411,0,33],[109,411,489,444,226,33],[506,411,783,444,0,66],[109,444,397,477,290,66],[418,444,914,477,0,99],[110,477,181,510,509,99],[198,477,753,510,0,132],[771,477,899,510,0,165],[109,510,488,543,141,165],[506,510,885,543,0,198],[109,543,268,576,392,198],[285,543,778,576,0,231],[109,576,664,609,0,264],[682,576,823,609,0,297],[109,609,559,642,154,297],[579,609,915,642,0,330],[109,642,342,675,349,330],[359,642,856,675,0,363],[109,675,166,704,510,363],[182,675,294,704,0,396]]),r[2],textBand('gallery-happiness',606,198,0.268,[[109,742,709,775,0,0],[727,742,915,775,0,33],[109,775,459,808,201,33],[476,775,870,808,0,66],[109,808,298,841,407,66],[315,808,813,841,0,99],[110,841,636,874,0,132],[653,841,900,874,0,165],[109,874,264,903,260,165]])])
narrow('gallery-answers',r=>[r[0],textBand('gallery-answers',606,297,0.05,[[110,232,666,265,0,0],[682,232,827,265,0,33],[110,265,548,298,158,33],[564,265,969,298,0,66],[109,298,297,331,418,66],[315,298,852,331,0,99],[109,331,165,364,550,99],[183,331,709,364,0,132],[727,331,959,364,0,165],[109,364,430,397,245,165],[448,364,885,397,0,198],[109,397,209,430,450,198],[226,397,812,430,0,231],[829,397,944,430,0,264],[109,430,558,463,128,264]]),centerRow(r[2]),r[3],r[4],r[5],r[6]])
narrow('gallery-output',r=>[r[0],textBand('gallery-output',606,297,0.068,[[114,267,684,300,0,0],[701,267,1297,300,0,33],[1318,267,1741,300,0,66],[113,300,185,333,436,66],[201,300,757,333,0,99],[775,300,1374,333,0,132],[1392,300,1756,333,0,165],[113,333,272,366,377,165],[290,333,346,366,549,165],[363,333,860,366,0,198],[877,333,1462,366,0,231],[1479,333,1649,366,0,264]]),r[2],centerRow(r[3],1),r[4]])
narrow('gallery-personal',r=>[
  band([97,338,1207,659],[...r[0].parts,...r[1].parts,...r[2].parts]),
  artPage('personal',[99,667,1207,687],.148,'reveal'),
  textBand('gallery-personal',606,198,0.258,[[110,703,709,736,0,0],[726,703,1175,736,0,33],[110,736,195,769,462,33],[212,736,680,769,0,66],[697,736,1163,769,0,99],[110,769,136,802,479,99],[153,769,651,802,0,132],[667,769,1105,802,0,165],[109,802,191,832,451,165]]),centerRow(r[3]),centerRow({...r[4],portion:.87})])
narrow('gallery-backdrop',r=>[r[0],r[1],textBand('gallery-backdrop',684,78,0.135,[[136,608,801,647,0,0],[821,608,972,647,0,39],[135,647,556,683,166,39]]),r[5],textBand('gallery-backdrop',684,117,0.19,[[135,725,745,764,0,0],[770,725,972,764,0,39],[137,764,594,803,217,39],[615,764,990,803,0,78],[135,803,333,835,390,78]]),r[4]])
narrow('gallery-books',r=>[r[0],r[1],r[3],r[2]])
narrow('gallery-disc',r=>[
  centerRow({...r[0],portion:.77},1),r[1],
  band([0,0,750,169],[arrange(r[2].parts[0],0,31),
    ...r[3].parts.map(p=>arrange(p,p.rect[0]-171,p.rect[1]-181))]),
  r[4],r[5],centerRow(r[6],1),r[7]])
narrow('gallery-plush',r=>[
  r[0],textBand('gallery-plush',606,198,0.05,[[213,109,798,142,0,0],[814,109,1179,142,0,33],[213,142,400,175,378,33],[418,142,988,175,0,66],[1005,142,1194,175,0,99],[212,175,608,208,202,99],[623,175,1194,208,0,132],[211,208,779,241,0,165]]),artPage('plush',[110,100,198,182],.064,'object',.14),
  band([0,0,841,541],[arrange(r[7].parts[0],0,0),arrange(r[2].parts[0],666,29),arrange(r[3].parts[0],665,293)]),
  centerRow(r[4]),
  band([0,0,755,349],[arrange(r[5].parts[0],0,0),arrange(r[6].parts[0],390,0)]),
  centerRow({...r[8],portion:.89})])
narrow('gallery-stamp',r=>[r[0],textBand('gallery-stamp',606,264,0.057,[[110,247,591,280,0,0],[609,247,1165,280,0,33],[1181,247,1766,280,0,66],[109,280,680,313,0,99],[697,280,1282,313,0,132],[1299,280,1767,313,0,165],[110,313,195,346,481,165],[211,313,767,346,0,198],[784,313,1116,346,0,231]]),textBand('gallery-stamp',606,264,0.109,[[113,381,684,414,0,0],[701,381,1198,414,0,33],[1214,381,1727,414,0,66],[113,414,155,447,526,66],[172,414,772,447,0,99],[789,414,1388,447,0,132],[1406,414,1756,447,0,165],[113,447,332,480,363,165],[348,447,918,480,0,198],[935,447,1502,480,0,231]]),r[3],centerRow(r[6]),r[4],r[5],centerRow(r[7])])
narrow('gallery-city',r=>[centerRow(r[0],1),r[1],...r.slice(2,6),
  band([0,0,550,260],[
    arrange(r[6].parts[0],0,0),
    arrange(r[7].parts[0],284,0,1.35),
    arrange(r[8].parts[0],466,0,.9)
  ])])
narrow('gallery-thanks',r=>[
  band([0,0,794,64],[arrange(r[0].parts[0],0,0),arrange(r[1].parts[0],609,0)]),
  {...r[2],gap:.38},{...r[3],gap:.084},{...r[4],gap:.19},r[5]])
