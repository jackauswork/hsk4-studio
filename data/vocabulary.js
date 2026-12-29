import { examples } from './examples.js';

const raw=[
['爱情','àiqíng','tình yêu','love','n.'],['安排','ānpái','sắp xếp','arrange','v.'],['安全','ānquán','an toàn','safe','adj.'],['按时','ànshí','đúng giờ','on time','adv.'],['按照','ànzhào','theo','according to','prep.'],['百分之','bǎifēnzhī','phần trăm','percent','n.'],['棒','bàng','tuyệt','excellent','adj.'],['包子','bāozi','bánh bao','steamed bun','n.'],['保护','bǎohù','bảo vệ','protect','v.'],['保证','bǎozhèng','đảm bảo','guarantee','v.'],['报名','bàomíng','đăng ký','sign up','v.'],['抱','bào','ôm','hug','v.'],['抱歉','bàoqiàn','xin lỗi','sorry','adj.'],['倍','bèi','lần','times','mw.'],['本来','běnlái','vốn dĩ','originally','adv.'],['笨','bèn','ngốc','foolish','adj.'],['比如','bǐrú','ví dụ','for example','conj.'],['毕业','bìyè','tốt nghiệp','graduate','v.'],['遍','biàn','lượt','a time','mw.'],['标准','biāozhǔn','tiêu chuẩn','standard','n.'],['表格','biǎogé','bảng biểu','form','n.'],['表示','biǎoshì','thể hiện','express','v.'],['表演','biǎoyǎn','biểu diễn','perform','v.'],['表扬','biǎoyáng','khen ngợi','praise','v.'],['饼干','bǐnggān','bánh quy','biscuit','n.'],['并且','bìngqiě','hơn nữa','moreover','conj.'],['博士','bóshì','tiến sĩ','doctorate','n.'],['不得不','bùdébù','buộc phải','have to','aux.'],['不管','bùguǎn','bất kể','no matter','conj.'],['不仅','bùjǐn','không chỉ','not only','conj.'],['部分','bùfen','phần','part','n.'],['擦','cā','lau','wipe','v.'],['猜','cāi','đoán','guess','v.'],['材料','cáiliào','tài liệu','material','n.'],['参观','cānguān','tham quan','visit','v.'],['餐厅','cāntīng','nhà hàng','restaurant','n.'],['厕所','cèsuǒ','nhà vệ sinh','restroom','n.'],['差不多','chàbuduō','gần như','almost','adv.'],['长城','Chángchéng','Vạn Lý Trường Thành','Great Wall','n.'],['长江','Chángjiāng','Trường Giang','Yangtze River','n.'],['尝','cháng','nếm','taste','v.'],['场','chǎng','buổi','event','mw.'],['超过','chāoguò','vượt quá','exceed','v.'],['乘坐','chéngzuò','đi bằng','ride','v.'],['成功','chénggōng','thành công','succeed','v.'],['成为','chéngwéi','trở thành','become','v.'],['诚实','chéngshí','thật thà','honest','adj.'],['乘客','chéngkè','hành khách','passenger','n.'],['吃惊','chījīng','ngạc nhiên','surprised','adj.'],['重新','chóngxīn','lại','again','adv.'],['抽烟','chōuyān','hút thuốc','smoke','v.'],['出差','chūchāi','đi công tác','go on a business trip','v.'],['出发','chūfā','khởi hành','set off','v.'],['出生','chūshēng','sinh ra','be born','v.'],['出现','chūxiàn','xuất hiện','appear','v.'],['厨房','chúfáng','nhà bếp','kitchen','n.'],['传真','chuánzhēn','fax','fax','n.'],['窗户','chuānghu','cửa sổ','window','n.'],['词语','cíyǔ','từ ngữ','word','n.'],['从来','cónglái','xưa nay','always','adv.'],['粗心','cūxīn','bất cẩn','careless','adj.'],['存','cún','cất','keep','v.'],['错误','cuòwù','lỗi','mistake','n.'],['答案','dá’àn','đáp án','answer','n.'],['打扮','dǎban','ăn mặc','dress up','v.'],['打扰','dǎrǎo','làm phiền','disturb','v.'],['打印','dǎyìn','in','print','v.'],['打折','dǎzhé','giảm giá','discount','v.'],['打针','dǎzhēn','tiêm','get an injection','v.'],['大概','dàgài','có lẽ','probably','adv.'],['大使馆','dàshǐguǎn','đại sứ quán','embassy','n.'],['大约','dàyuē','khoảng','approximately','adv.'],['戴','dài','đeo','wear','v.'],['代表','dàibiǎo','đại diện','represent','v.'],['代替','dàitì','thay thế','replace','v.'],['当','dāng','khi','when','conj.'],['当时','dāngshí','lúc đó','at that time','n.'],['刀','dāo','dao','knife','n.'],['导游','dǎoyóu','hướng dẫn viên','tour guide','n.'],['到处','dàochù','khắp nơi','everywhere','adv.'],['到底','dàodǐ','rốt cuộc','after all','adv.'],['道歉','dàoqiàn','xin lỗi','apologize','v.'],['得意','déyì','đắc ý','pleased with oneself','adj.'],['底','dǐ','đáy','bottom','n.'],['地点','dìdiǎn','địa điểm','location','n.'],['地球','dìqiú','Trái Đất','Earth','n.'],['地址','dìzhǐ','địa chỉ','address','n.'],['掉','diào','rơi','fall','v.'],['调查','diàochá','điều tra','investigate','v.'],['丢','diū','mất','lose','v.'],['动作','dòngzuò','động tác','movement','n.'],['堵车','dǔchē','tắc đường','traffic jam','v.'],['肚子','dùzi','bụng','stomach','n.'],['短信','duǎnxìn','tin nhắn','text message','n.'],['对话','duìhuà','đối thoại','dialogue','n.'],['对面','duìmiàn','đối diện','opposite','n.'],['而','ér','mà','and','conj.'],['儿童','értóng','trẻ em','children','n.'],['发生','fāshēng','xảy ra','happen','v.'],['发展','fāzhǎn','phát triển','develop','v.'],['法律','fǎlǜ','pháp luật','law','n.'],['翻译','fānyì','dịch','translate','v.'],['烦恼','fánnǎo','phiền não','troubled','adj.'],['反对','fǎnduì','phản đối','oppose','v.'],['方法','fāngfǎ','phương pháp','method','n.'],['方面','fāngmiàn','phương diện','aspect','n.'],['方向','fāngxiàng','phương hướng','direction','n.'],['房东','fángdōng','chủ nhà','landlord','n.'],['放弃','fàngqì','từ bỏ','give up','v.'],['放暑假','fàngshǔjià','nghỉ hè','begin summer vacation','v.'],['放松','fàngsōng','thư giãn','relax','v.'],['份','fèn','phần','portion','mw.'],['丰富','fēngfù','phong phú','rich','adj.'],['否则','fǒuzé','nếu không','otherwise','conj.'],['符合','fúhé','phù hợp','conform to','v.'],['父亲','fùqīn','cha','father','n.'],['付款','fùkuǎn','thanh toán','pay','v.'],['负责','fùzé','chịu trách nhiệm','be responsible','v.'],['复印','fùyìn','photocopy','photocopy','v.'],['复杂','fùzá','phức tạp','complicated','adj.'],['富','fù','giàu','wealthy','adj.'],['改变','gǎibiàn','thay đổi','change','v.'],['干杯','gānbēi','cạn ly','cheers','v.'],['赶','gǎn','đuổi kịp','hurry','v.'],['敢','gǎn','dám','dare','aux.'],['感动','gǎndòng','cảm động','move','v.'],['感觉','gǎnjué','cảm giác','feel','v.'],['感情','gǎnqíng','tình cảm','feeling','n.']
];
const fallback = (r) => ({
  zh: `我在课本里学到了“${r[0]}”这个词。`,
  pinyin: `Wǒ zài kèběn lǐ xuédào le “${r[1]}” zhège cí.`,
  en: `I came across the word “${r[3]}” in my textbook.`,
});

export const vocabulary = raw.map((r, i) => {
  // every word carries a purpose-written sentence; the template above is only
  // a safety net for a word that has not been written up yet
  const row = examples[r[0]];
  // row layout: [pinyin, chinese, vietnamese, english]
  const example = row
    ? { zh: row[1], pinyin: row[0], vi: row[2], en: row[3] }
    : { ...fallback(r), vi: '' };
  return {
    id: i + 1,
    hanzi: r[0],
    pinyin: r[1],
    vi: r[2],
    en: r[3],
    pos: r[4],
    hsk: 4,
    example,
    audioHint: `Speak ${r[0]} clearly in Mandarin.`,
  };
});
export const exampleCoverage = raw.filter((r) => examples[r[0]]).length;
export const vocabularyCount=vocabulary.length;
export default vocabulary;
