import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

type P3Props = {
  screen: string;
  go: (screen: string) => void;
  events: { id: number; title: string; time: string; day: string; registered?: boolean }[];
  privacy: Record<string, boolean>;
};
type PortfolioItem = { id: number; kind: string; title: string; detail: string; date: string; included: boolean };
type Comment = { id: number; author: string; text: string };
type Post = { id: number; author: string; topic: string; text: string; own: boolean; hidden: boolean; comments: Comment[] };
type MatchProfile = { id: number; name: string; major: string; courses: string[]; slots: string[]; reason: string; contact: string; peerConsent: boolean; blocked: boolean };
const key = 'universe-phase3-v1';
const seed = {
  checkins: [] as { id: number; eventId: number; title: string; time: string; date: string }[],
  portfolio: [
    { id: 3001, kind: 'Dự án', title: 'UniVerse — ứng dụng đồng hành sinh viên', detail: 'Thiết kế luồng học tập và trải nghiệm người dùng cho ứng dụng di động.', date: '2026', included: true },
    { id: 3002, kind: 'Thành tích', title: 'Hoàn thành học phần Thiết kế giao diện', detail: 'Thực hành xây dựng prototype và kiểm thử khả dụng.', date: '2026', included: true },
  ] as PortfolioItem[],
  portfolioShared: false,
  posts: [
    { id: 3101, author: 'Minh Anh', topic: 'Học tập', text: 'Mọi người thường chia nhỏ thời gian ôn cấu trúc dữ liệu như thế nào?', own: false, hidden: false, comments: [{ id: 3111, author: 'Gia Huy', text: 'Mình học mỗi lần 25 phút và xen kẽ bài tập.' }] },
    { id: 3102, author: 'Bảo Ngọc', topic: 'Đời sống UIT', text: 'Có ai biết khu tự học nào yên tĩnh vào buổi chiều không?', own: false, hidden: false, comments: [] },
  ] as Post[],
  matchEnabled: false,
  matchCourses: ['Cấu trúc dữ liệu', 'Cơ sở dữ liệu'] as string[],
  matchSlots: ['Tối T4'] as string[],
  reportedMatches: [] as number[],
  matches: [
    { id: 3201, name: 'Gia Huy', major: 'Khoa học máy tính', courses: ['Cấu trúc dữ liệu', 'Cơ sở dữ liệu'], slots: ['Tối T2', 'Tối T4'], reason: 'Trùng 2 môn học và 1 khung giờ buổi tối.', contact: 'giahuy.demo@universe.local', peerConsent: true, blocked: false },
    { id: 3202, name: 'Minh Anh', major: 'Kỹ thuật phần mềm', courses: ['Cấu trúc dữ liệu', 'Mạng máy tính'], slots: ['Chiều T3', 'Tối T4'], reason: 'Có chung môn Cấu trúc dữ liệu và khung Tối T4.', contact: 'minhanh.demo@universe.local', peerConsent: false, blocked: false },
  ] as MatchProfile[],
  requests: [] as number[],
};
type P3Data = typeof seed;

function Card({ children, style }: { children: React.ReactNode; style?: any }) { return <View style={[s.card, style]}>{children}</View>; }
function Button({ title, onPress, kind = 'primary', compact = false }: { title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger'; compact?: boolean }) { return <Pressable onPress={onPress} style={[s.button, kind === 'secondary' && s.buttonSecondary, kind === 'danger' && s.buttonDanger, compact && s.compact]}><Text style={[s.buttonText, kind !== 'primary' && s.buttonTextSecondary]}>{title}</Text></Pressable>; }
function Tag({ children }: { children: React.ReactNode }) { return <View style={s.tag}><Text style={s.tagText}>{children}</Text></View>; }
function Intro({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) { return <View style={s.intro}><Text style={s.eyebrow}>{eyebrow}</Text><Text style={s.title}>{title}</Text><Text style={s.body}>{body}</Text></View>; }
function Notice({ children, danger = false }: { children: React.ReactNode; danger?: boolean }) { return <View style={[s.notice, danger && s.noticeDanger]}><Text style={[s.noticeText, danger && s.noticeDangerText]}>{children}</Text></View>; }
function Field({ label, value, onChangeText, placeholder, multiline = false }: any) { return <View style={s.fieldGroup}><Text style={s.label}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} multiline={multiline} style={[s.input, multiline && s.multiline]} /></View>; }

export function Phase3Home({ go }: { go: (screen: string) => void }) {
  const entries = [
    ['⌗', 'Check-in hoạt động', 'p3-checkin', 'Quét mã QR mẫu và xem lịch sử tham gia'],
    ['▤', 'Portfolio cá nhân', 'p3-portfolio', 'Tổng hợp dự án, thành tích và kinh nghiệm'],
    ['☷', 'Cộng đồng', 'p3-community', 'Trao đổi theo chủ đề trong cộng đồng mẫu'],
    ['⌕', 'Study Match', 'p3-match', 'Tìm bạn học theo môn và khung giờ chung'],
  ];
  return <View><Text style={s.eyebrow}>GIAI ĐOẠN 3 · COULD</Text><Text style={s.title}>Kết nối & phát triển</Text><Text style={s.body}>Các luồng cộng đồng và hoạt động dùng dữ liệu mô phỏng trên thiết bị.</Text><View style={s.grid}>{entries.map(([icon, title, route, body]) => <Pressable key={route} onPress={() => go(route)} style={s.tile}><Text style={s.tileIcon}>{icon}</Text><Text style={s.tileTitle}>{title}</Text><Text style={s.small}>{body}</Text><Text style={s.link}>Mở luồng →</Text></Pressable>)}</View><Text style={s.sample}>DỮ LIỆU MẪU · KHÔNG CÓ TÀI KHOẢN HAY MÁY CHỦ</Text></View>;
}

export default function Phase3Screen({ screen, go, events, privacy }: P3Props) {
  const [data, setData] = useState<P3Data>(seed);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeDanger, setNoticeDanger] = useState(false);
  const [qrCode, setQrCode] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<number | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDetail, setDraftDetail] = useState('');
  const [draftKind, setDraftKind] = useState('Dự án');
  const [draftPost, setDraftPost] = useState('');
  const [draftTopic, setDraftTopic] = useState('Học tập');
  const [commentDrafts, setCommentDrafts] = useState<Record<number, string>>({});

  useEffect(() => {
    const { default: AsyncStorage } = require('@react-native-async-storage/async-storage');
    AsyncStorage.getItem(key).then((raw: string | null) => {
      if (raw) setData({ ...seed, ...JSON.parse(raw) });
      setReady(true);
    }).catch(() => setReady(true));
  }, []);
  useEffect(() => {
    if (!ready) return;
    const { default: AsyncStorage } = require('@react-native-async-storage/async-storage');
    AsyncStorage.setItem(key, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);
  const patch = (next: Partial<P3Data>) => setData(old => ({ ...old, ...next }));
  const inform = (message: string, danger = false) => { setNotice(message); setNoticeDanger(danger); };
  const registered = events.filter(event => event.registered);
  const privatePortfolio = privacy.portfolio === false;

  const addPortfolio = () => {
    if (!draftTitle.trim() || !draftDetail.trim()) return inform('Nhập tiêu đề và mô tả trước khi thêm mục.', true);
    patch({ portfolio: [{ id: Date.now(), kind: draftKind, title: draftTitle.trim(), detail: draftDetail.trim(), date: new Date().getFullYear().toString(), included: true }, ...data.portfolio] });
    setDraftTitle(''); setDraftDetail(''); inform('Đã thêm mục vào portfolio riêng tư.');
  };
  const savePost = () => {
    if (!draftPost.trim()) return inform('Bài viết chưa có nội dung.', true);
    const check = moderate(draftPost);
    if (check) {
      inform(check === 'self-harm' ? 'Bài viết bị chặn vì nội dung có thể liên quan đến tự làm hại. Mở Tài nguyên hỗ trợ nếu bạn cần trợ giúp.' : `Bài viết bị chặn vì có thể chứa ${check === 'personal' ? 'thông tin cá nhân' : 'từ ngữ không phù hợp'}. Hãy sửa nội dung rồi thử lại.`, true);
      return;
    }
    patch({ posts: [{ id: Date.now(), author: 'Bạn', topic: draftTopic, text: draftPost.trim(), own: true, hidden: false, comments: [] }, ...data.posts] });
    setDraftPost(''); inform('Bài viết đã được đăng trong cộng đồng mẫu.');
  };
  const requestCheckin = (checkedAt: Date) => {
    const event = registered.find(item => item.id === selectedEvent);
    if (!event) return inform(registered.length ? 'Chọn hoạt động đã đăng ký trước khi quét mã.' : 'Bạn chưa có hoạt động đã đăng ký để check-in.', true);
    if (qrCode.trim() !== sampleQr(event.id)) return inform('Mã QR không hợp lệ hoặc đã hết hạn. Kiểm tra mã mẫu của hoạt động rồi thử lại.', true);
    if (data.checkins.some(item => item.eventId === event.id)) return inform('Bạn đã check-in hoạt động này. Lịch sử tham gia đã được lưu.', true);
    patch({ checkins: [{ id: checkedAt.getTime(), eventId: event.id, title: event.title, time: event.time, date: checkedAt.toLocaleDateString('vi-VN') }, ...data.checkins] });
    setQrCode(''); inform('Check-in thành công. Hoạt động đã được thêm vào lịch sử.');
  };
  const toggleReport = (post: Post) => {
    Alert.alert('Báo cáo bài viết?', 'Bài viết được báo cáo sẽ bị ẩn khỏi danh sách cộng đồng mẫu.', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Báo cáo và ẩn', style: 'destructive', onPress: () => patch({ posts: data.posts.map(item => item.id === post.id ? { ...item, hidden: true } : item) }) },
    ]);
  };
  const addComment = (post: Post) => {
    const value = (commentDrafts[post.id] || '').trim();
    if (!value) return;
    const check = moderate(value);
    if (check) return inform('Bình luận bị chặn vì có nội dung không phù hợp hoặc thông tin cá nhân.', true);
    patch({ posts: data.posts.map(item => item.id === post.id ? { ...item, comments: [...item.comments, { id: Date.now(), author: 'Bạn', text: value }] } : item) });
    setCommentDrafts({ ...commentDrafts, [post.id]: '' }); inform('Đã thêm bình luận.');
  };

  if (screen === 'p3-checkin') return <View style={s.root}><Intro eyebrow="SỰ KIỆN & HOẠT ĐỘNG" title="Check-in hoạt động" body="Mô phỏng quét mã QR bằng mã mẫu của một hoạt động bạn đã đăng ký." />{notice ? <Notice danger={noticeDanger}>{notice}{notice.includes('Tài nguyên hỗ trợ') ? <Text onPress={() => go('p2-support')} style={s.inlineLink}>  Mở tài nguyên hỗ trợ →</Text> : null}</Notice> : null}<Card><Text style={s.cardTitle}>Hoạt động đã đăng ký</Text>{registered.length ? registered.map(event => <Pressable key={event.id} onPress={() => { setSelectedEvent(event.id); setQrCode(sampleQr(event.id)); inform(`Đã chọn ${event.title}. Mã QR mẫu đã được điền để mô phỏng quét.`); }} style={[s.selectRow, selectedEvent === event.id && s.selected]}><View style={s.flex}><Text style={s.cardTitle}>{event.title}</Text><Text style={s.small}>{event.day} · {event.time}</Text></View><Text style={s.link}>{selectedEvent === event.id ? 'Đang chọn' : 'Chọn'}</Text></Pressable>) : <><Text style={s.body}>Chưa có hoạt động đã đăng ký để check-in.</Text><Button title="Khám phá sự kiện" kind="secondary" compact onPress={() => go('p2-events')} /></>}</Card>{registered.length ? <Card><Text style={s.cardTitle}>Mã check-in mẫu</Text><Text style={s.small}>Chọn hoạt động để điền mã mô phỏng. Mã QR thật không được quét trong bản frontend.</Text><Field label="Mã QR" value={qrCode} onChangeText={setQrCode} placeholder="Nhập mã QR của hoạt động" /><View style={s.row}><Button title="Điền mã mẫu" kind="secondary" onPress={() => selectedEvent && setQrCode(sampleQr(selectedEvent))} /><Button title="Xác nhận check-in" onPress={() => requestCheckin(new Date())} /></View></Card> : null}<Text style={s.sectionTitle}>Lịch sử check-in</Text>{data.checkins.length ? data.checkins.map(item => <Card key={item.id} style={s.listRow}><Text style={s.successIcon}>✓</Text><View style={s.flex}><Text style={s.cardTitle}>{item.title}</Text><Text style={s.small}>{item.date} · {item.time}</Text></View><Tag>Đã tham gia</Tag></Card>) : <Card style={s.empty}><Text style={s.emptyIcon}>⌗</Text><Text style={s.cardTitle}>Chưa có lịch sử check-in</Text><Text style={s.small}>Sau khi check-in hoạt động đã đăng ký, lịch sử sẽ hiển thị ở đây.</Text></Card>}<Sample /></View>;

  if (screen === 'p3-portfolio') return <View style={s.root}><Intro eyebrow="CAREER DNA" title="Portfolio cá nhân" body="Chọn các mục muốn đưa vào hồ sơ. Portfolio mặc định riêng tư; chỉ chia sẻ khi bạn bật." />{privatePortfolio ? <Card style={s.notice}><Text style={s.noticeText}>Quyền Portfolio đang tắt. Bật trong Quyền riêng tư để quản lý dữ liệu portfolio.</Text><Button title="Mở Quyền riêng tư" kind="secondary" compact onPress={() => go('privacy')} /></Card> : <>{notice ? <Notice danger={noticeDanger}>{notice}</Notice> : null}<Card><Text style={s.cardTitle}>Thêm nội dung</Text><View style={s.chips}>{['Dự án', 'Thành tích', 'Kinh nghiệm'].map(kind => <Pressable key={kind} onPress={() => setDraftKind(kind)} style={[s.chip, draftKind === kind && s.chipSelected]}><Text style={[s.chipText, draftKind === kind && s.chipTextSelected]}>{kind}</Text></Pressable>)}</View><Field label="Tiêu đề" value={draftTitle} onChangeText={setDraftTitle} placeholder="Ví dụ: Dự án môn học" /><Field label="Mô tả" value={draftDetail} onChangeText={setDraftDetail} placeholder="Vai trò, kết quả hoặc điều đã học" multiline /><Button title="Thêm vào portfolio" onPress={addPortfolio} /></Card><Card style={s.shareBox}><Text style={s.cardTitle}>Chia sẻ portfolio</Text><Text style={s.small}>Chỉ các mục được chọn mới có trong bản xem trước chia sẻ. Tắt công tắc để giữ portfolio riêng tư.</Text><View style={s.settingRow}><Text style={s.body}>{data.portfolioShared ? 'Đang bật chia sẻ bản xem trước' : 'Riêng tư'}</Text><Switch value={data.portfolioShared} onValueChange={value => patch({ portfolioShared: value })} trackColor={{ true: '#2B66FF' }} /></View><Button title="Xem trước một trang" kind="secondary" onPress={() => go('p3-portfolio-preview')} /></Card><Text style={s.sectionTitle}>Các mục trong portfolio</Text>{data.portfolio.length ? data.portfolio.map(item => <Card key={item.id}><View style={s.itemTop}><Tag>{item.kind}</Tag><Pressable onPress={() => patch({ portfolio: data.portfolio.filter(row => row.id !== item.id) })}><Text style={s.delete}>Xóa</Text></Pressable></View><TextInput style={s.editTitle} value={item.title} onChangeText={value => patch({ portfolio: data.portfolio.map(row => row.id === item.id ? { ...row, title: value } : row) })} /><TextInput style={s.editDetail} value={item.detail} multiline onChangeText={value => patch({ portfolio: data.portfolio.map(row => row.id === item.id ? { ...row, detail: value } : row) })} /><Text style={s.small}>{item.date}</Text><View style={s.settingRow}><Text style={s.body}>Đưa vào bản chia sẻ</Text><Switch value={item.included} onValueChange={value => patch({ portfolio: data.portfolio.map(row => row.id === item.id ? { ...row, included: value } : row) })} disabled={!data.portfolioShared} /></View></Card>) : <Card style={s.empty}><Text style={s.cardTitle}>Portfolio chưa có mục nào</Text><Text style={s.small}>Thêm dự án, thành tích hoặc kinh nghiệm của bạn.</Text></Card>}<Sample /></>}</View>;

  if (screen === 'p3-portfolio-preview') return <PortfolioPreview data={data} go={go} privatePortfolio={privatePortfolio} />;

  if (screen === 'p3-community') return <View style={s.root}><Intro eyebrow="CỘNG ĐỒNG SINH VIÊN" title="Thảo luận" body="Trao đổi kiến thức theo chủ đề trong cộng đồng dữ liệu mẫu trên thiết bị." />{notice ? <Notice danger={noticeDanger}>{notice}{notice.includes('Tài nguyên hỗ trợ') ? <Text onPress={() => go('p2-support')} style={s.inlineLink}>  Mở tài nguyên hỗ trợ →</Text> : null}</Notice> : null}<Card><Text style={s.cardTitle}>Tạo bài viết</Text><View style={s.chips}>{['Học tập', 'Đời sống UIT', 'Cơ hội'].map(topic => <Pressable key={topic} onPress={() => setDraftTopic(topic)} style={[s.chip, draftTopic === topic && s.chipSelected]}><Text style={[s.chipText, draftTopic === topic && s.chipTextSelected]}>{topic}</Text></Pressable>)}</View><Field label="Nội dung" value={draftPost} onChangeText={setDraftPost} placeholder="Chia sẻ câu hỏi hoặc kinh nghiệm" multiline /><Button title="Đăng bài" onPress={savePost} /></Card><Text style={s.sectionTitle}>Bài viết gần đây</Text>{data.posts.filter(post => !post.hidden).length ? data.posts.filter(post => !post.hidden).map(post => <Card key={post.id}><View style={s.itemTop}><Tag>{post.topic}</Tag><Text style={s.small}>{post.author}{post.own ? ' · Bạn' : ''}</Text></View><Text style={s.postText}>{post.text}</Text><View style={s.commentList}>{post.comments.map(comment => <View key={comment.id} style={s.comment}><Text style={s.small}><Text style={s.commentAuthor}>{comment.author}: </Text>{comment.text}</Text></View>)}</View><View style={s.commentComposer}><TextInput style={[s.input, s.flex]} value={commentDrafts[post.id] || ''} onChangeText={value => setCommentDrafts({ ...commentDrafts, [post.id]: value })} placeholder="Viết bình luận" /><Pressable onPress={() => addComment(post)} style={s.send}><Text style={s.sendText}>↑</Text></Pressable></View><View style={s.row}><Pressable onPress={() => post.own ? patch({ posts: data.posts.filter(item => item.id !== post.id) }) : toggleReport(post)}><Text style={s.link}>{post.own ? 'Xóa bài viết của tôi' : 'Báo cáo bài viết'}</Text></Pressable></View></Card>) : <Card style={s.empty}><Text style={s.cardTitle}>Chưa có bài viết</Text><Text style={s.small}>Hãy đăng chủ đề đầu tiên để bắt đầu trao đổi.</Text></Card>}<Text style={s.sample}>BÁO CÁO BÀI VIẾT SẼ ẨN BÀI TRONG CỘNG ĐỒNG MẪU</Text></View>;

  if (screen === 'p3-match' && data.matchEnabled && privacy.schedule === false) return <View style={s.root}><Intro eyebrow="HỌC CÙNG NHAU" title="Study Match" body="Gợi ý dùng môn học và khung giờ. Quyền Lịch học đang tắt nên chưa hiển thị hồ sơ phù hợp." /><Card><Text style={s.cardTitle}>Bật quyền Lịch học để tiếp tục</Text><Text style={s.small}>Study Match không đọc lịch khi bạn đã tắt quyền này.</Text><Button title="Mở Quyền riêng tư" kind="secondary" onPress={() => go('privacy')} /><Button title="Tắt tham gia Study Match" kind="secondary" onPress={() => patch({ matchEnabled: false })} /></Card></View>;
  if (screen === 'p3-match') return <View style={s.root}><Intro eyebrow="HỌC CÙNG NHAU" title="Study Match" body="Gợi ý bạn học theo môn và khung giờ chung. Liên hệ chỉ hiện khi cả hai bên đồng ý." />{notice ? <Notice>{notice}</Notice> : null}<Card style={s.settingRow}><View style={s.flex}><Text style={s.cardTitle}>Tham gia Study Match</Text><Text style={s.small}>Bạn có thể tắt bất cứ lúc nào. Khi tắt, hồ sơ của bạn không tham gia gợi ý.</Text></View><Switch value={data.matchEnabled} onValueChange={value => patch({ matchEnabled: value })} trackColor={{ true: '#2B66FF' }} /></Card>{data.matchEnabled ? <Card><Text style={s.cardTitle}>Môn học và giờ bạn muốn học</Text><Text style={s.small}>Chọn các chủ đề và khung giờ để lọc gợi ý mẫu.</Text><Text style={s.label}>Môn học</Text><View style={s.chips}>{['Cấu trúc dữ liệu', 'Cơ sở dữ liệu', 'Mạng máy tính', 'Thiết kế giao diện'].map(course => <Pressable key={course} onPress={() => patch({ matchCourses: data.matchCourses.includes(course) ? data.matchCourses.filter(value => value !== course) : [...data.matchCourses, course] })} style={[s.chip, data.matchCourses.includes(course) && s.chipSelected]}><Text style={[s.chipText, data.matchCourses.includes(course) && s.chipTextSelected]}>{course}</Text></Pressable>)}</View><Text style={s.label}>Khung giờ</Text><View style={s.chips}>{['Sáng T2', 'Chiều T3', 'Tối T2', 'Tối T4', 'Sáng T7'].map(slot => <Pressable key={slot} onPress={() => patch({ matchSlots: data.matchSlots.includes(slot) ? data.matchSlots.filter(value => value !== slot) : [...data.matchSlots, slot] })} style={[s.chip, data.matchSlots.includes(slot) && s.chipSelected]}><Text style={[s.chipText, data.matchSlots.includes(slot) && s.chipTextSelected]}>{slot}</Text></Pressable>)}</View></Card> : null}{!data.matchEnabled ? <Card style={s.empty}><Text style={s.emptyIcon}>⌕</Text><Text style={s.cardTitle}>Study Match đang tắt</Text><Text style={s.small}>Bật tham gia để xem các hồ sơ phù hợp theo môn và giờ học.</Text></Card> : <>{data.matches.filter(match => !match.blocked && match.courses.some(course => data.matchCourses.includes(course)) && match.slots.some(slot => data.matchSlots.includes(slot))).map(match => { const commonCourses = match.courses.filter(course => data.matchCourses.includes(course)); const commonSlots = match.slots.filter(slot => data.matchSlots.includes(slot)); const requested = data.requests.includes(match.id); const mutual = requested && match.peerConsent; const reported = data.reportedMatches.includes(match.id); return <Card key={match.id}><View style={s.itemTop}><View style={s.avatar}><Text style={s.avatarText}>{match.name.slice(0, 1)}</Text></View><View style={s.flex}><Text style={s.cardTitle}>{match.name}</Text><Text style={s.small}>{match.major}</Text></View><Tag>Gợi ý mẫu</Tag></View><Text style={s.body}>Trùng {commonCourses.length} môn học và {commonSlots.length} khung giờ bạn đã chọn.</Text><Text style={s.label}>Môn học chung</Text><View style={s.chips}>{commonCourses.map(course => <Tag key={course}>{course}</Tag>)}</View><Text style={s.label}>Khung giờ chung</Text><View style={s.chips}>{commonSlots.map(slot => <Tag key={slot}>{slot}</Tag>)}</View>{mutual ? <Notice>Hai bên đã đồng ý. Liên hệ mẫu: {match.contact}</Notice> : <><Text style={s.helper}>{requested ? 'Bạn đã đồng ý kết nối. Thông tin liên hệ vẫn ẩn cho tới khi đối phương đồng ý.' : 'Thông tin liên hệ đang ẩn.'}</Text><Button title={requested ? 'Đã gửi đề nghị' : 'Đề nghị kết nối'} kind={requested ? 'secondary' : 'primary'} onPress={() => { if (!requested) { patch({ requests: [...data.requests, match.id] }); inform('Đã ghi nhận đồng ý của bạn. Liên hệ chỉ mở khi cả hai cùng đồng ý.'); } }} />{requested && !match.peerConsent ? <Button title="Mô phỏng đối phương đồng ý" kind="secondary" compact onPress={() => patch({ matches: data.matches.map(item => item.id === match.id ? { ...item, peerConsent: true } : item) })} /> : null}</>}<View style={s.row}><Pressable onPress={() => patch({ matches: data.matches.map(item => item.id === match.id ? { ...item, blocked: true } : item) })}><Text style={s.link}>Chặn gợi ý</Text></Pressable><Pressable disabled={reported} onPress={() => patch({ reportedMatches: [...data.reportedMatches, match.id] })}><Text style={s.link}>{reported ? 'Đã báo cáo' : 'Báo cáo'}</Text></Pressable></View></Card>; })}{!data.matches.some(match => !match.blocked && match.courses.some(course => data.matchCourses.includes(course)) && match.slots.some(slot => data.matchSlots.includes(slot))) ? <Card style={s.empty}><Text style={s.cardTitle}>Chưa có gợi ý phù hợp</Text><Text style={s.small}>Thử lại khi có thêm hồ sơ học tập mẫu.</Text></Card> : null}</>}<Sample /></View>;

  return <View style={s.root}><Intro eyebrow="GIAI ĐOẠN 3" title="Không tìm thấy màn hình" body="Chọn một luồng GĐ3 từ tab Khám phá." /><Button title="Về Khám phá" kind="secondary" onPress={() => go('')} /></View>;
}

function PortfolioPreview({ data, go, privatePortfolio }: { data: P3Data; go: (screen: string) => void; privatePortfolio: boolean }) {
  const items = data.portfolio.filter(item => item.included);
  return <View style={s.root}><Intro eyebrow="XEM TRƯỚC" title="Portfolio một trang" body={privatePortfolio || !data.portfolioShared ? 'Đây là bản xem trước riêng tư. Chỉ nội dung bạn chọn mới xuất hiện.' : 'Bản xem trước chia sẻ mô phỏng · không tạo liên kết công khai.'} />{privatePortfolio ? <Card><Text style={s.body}>Quyền Portfolio đang tắt. Bật quyền để xem nội dung.</Text><Button title="Mở Quyền riêng tư" kind="secondary" onPress={() => go('privacy')} /></Card> : items.length ? <><Card style={s.previewHeader}><Text style={s.eyebrow}>UNIVERSE · PORTFOLIO</Text><Text style={s.title}>Hồ sơ cá nhân</Text><Text style={s.body}>Dự án · Thành tích · Kinh nghiệm</Text></Card>{items.map(item => <Card key={item.id}><Tag>{item.kind}</Tag><Text style={s.cardTitle}>{item.title}</Text><Text style={s.body}>{item.detail}</Text><Text style={s.small}>{item.date}</Text></Card>)}<Button title="Quay lại chỉnh sửa" kind="secondary" onPress={() => go('p3-portfolio')} /><Button title={data.portfolioShared ? 'Liên kết chia sẻ · mô phỏng' : 'Portfolio đang riêng tư'} onPress={() => Alert.alert('Bản xem trước', data.portfolioShared ? 'Đây là luồng mô phỏng; ứng dụng chưa có máy chủ để xuất liên kết công khai.' : 'Bật chia sẻ trong màn hình portfolio để tạo bản xem trước chia sẻ.')} /></> : <Card style={s.empty}><Text style={s.cardTitle}>Chưa chọn mục để hiển thị</Text><Text style={s.small}>Chọn ít nhất một mục trong portfolio trước khi xem trước.</Text><Button title="Quay lại portfolio" kind="secondary" compact onPress={() => go('p3-portfolio')} /></Card>}</View>;
}

function sampleQr(id: number) { return `UV-ACT-${id}-DEMO`; }
function moderate(value: string): 'self-harm' | 'personal' | 'offensive' | null {
  const text = value.toLowerCase();
  const selfHarm = ['tự làm hại', 'tự tử', 'muốn chết', 'tự sát'];
  const offensive = ['đồ ngu', 'thằng ngu', 'con ngu'];
  if (selfHarm.some(term => text.includes(term))) return 'self-harm';
  if (/(?:\+?84|0)(?:[\s().-]*\d){8,10}\b/u.test(text) || /(?:địa chỉ|số nhà)\s+\S+|\b(?:đường|hẻm|phố)\s+[\p{L}\d.-]+\s+(?:quận|phường|tp\.?)/iu.test(text)) return 'personal';
  if (offensive.some(term => text.includes(term))) return 'offensive';
  return null;
}
function Sample() { return <Text style={s.sample}>DỮ LIỆU MẪU · LƯU TRÊN THIẾT BỊ</Text>; }

const s = StyleSheet.create({
  root: { paddingBottom: 28 }, intro: { marginBottom: 15 }, eyebrow: { color: '#434655', fontSize: 10, letterSpacing: 1, fontWeight: '800', marginBottom: 6 }, title: { color: '#111C2D', fontSize: 26, lineHeight: 32, fontWeight: '800' }, body: { color: '#111C2D', fontSize: 14, lineHeight: 21, marginTop: 7 }, small: { color: '#434655', fontSize: 12, lineHeight: 18, marginTop: 4 }, helper: { color: '#434655', fontSize: 11, lineHeight: 16, marginTop: 8 }, card: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E6EAF2', borderRadius: 16, padding: 15, marginTop: 9, marginBottom: 3 }, cardTitle: { color: '#111C2D', fontSize: 14, lineHeight: 20, fontWeight: '800' }, button: { minHeight: 44, borderRadius: 13, backgroundColor: '#004CDC', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, marginTop: 10, flex: 1 }, buttonSecondary: { backgroundColor: '#EAF0FF' }, buttonDanger: { backgroundColor: '#FDEBE9' }, buttonText: { color: '#FFF', fontSize: 13, fontWeight: '800', textAlign: 'center' }, buttonTextSecondary: { color: '#004CDC' }, compact: { alignSelf: 'flex-start', flex: 0, minHeight: 36 }, fieldGroup: { marginTop: 9 }, label: { color: '#111C2D', fontSize: 12, fontWeight: '700', marginBottom: 4 }, input: { minHeight: 45, borderWidth: 1, borderColor: '#E6EAF2', borderRadius: 11, paddingHorizontal: 11, color: '#111C2D', backgroundColor: '#FFF', fontSize: 13 }, multiline: { minHeight: 75, paddingTop: 10, textAlignVertical: 'top' }, field: { flex: 1 }, row: { flexDirection: 'row', gap: 8, alignItems: 'center' }, flex: { flex: 1 }, sectionTitle: { color: '#111C2D', fontSize: 17, fontWeight: '800', marginTop: 18, marginBottom: 4 }, selectRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: '#E6EAF2', borderRadius: 12, padding: 11, marginTop: 9 }, selected: { borderColor: '#004CDC', backgroundColor: '#F3F6FF' }, link: { color: '#004CDC', fontSize: 12, fontWeight: '800', marginTop: 7 }, inlineLink: { color: '#004CDC', fontWeight: '800' }, listRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, successIcon: { color: '#087B69', fontWeight: '900', fontSize: 20 }, tag: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, backgroundColor: '#EAF0FF', marginRight: 5, marginBottom: 4 }, tagText: { color: '#004CDC', fontSize: 10, fontWeight: '800' }, empty: { alignItems: 'center', paddingVertical: 22 }, emptyIcon: { color: '#004CDC', fontSize: 30, marginBottom: 6 }, sample: { color: '#434655', fontSize: 9, letterSpacing: 1, textAlign: 'center', marginTop: 18, marginBottom: 6 }, notice: { backgroundColor: '#EFF5FF', borderRadius: 12, padding: 12, marginVertical: 8 }, noticeDanger: { backgroundColor: '#FFF0EE' }, noticeText: { color: '#18408C', fontSize: 12, lineHeight: 18 }, noticeDangerText: { color: '#8C2C20' }, chips: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 9, marginBottom: 3 }, chip: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F0F2F7', marginRight: 6, marginBottom: 6 }, chipSelected: { backgroundColor: '#EAF0FF' }, chipText: { color: '#434655', fontSize: 11, fontWeight: '700' }, chipTextSelected: { color: '#004CDC' }, shareBox: { backgroundColor: '#F3F6FF' }, settingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 }, itemTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, delete: { color: '#BA1A1A', fontSize: 12, fontWeight: '800', padding: 7 }, editTitle: { color: '#111C2D', fontSize: 14, lineHeight: 20, fontWeight: '800', paddingVertical: 6 }, editDetail: { color: '#111C2D', fontSize: 13, lineHeight: 19, paddingVertical: 6, minHeight: 48, textAlignVertical: 'top' }, previewHeader: { backgroundColor: '#EAF0FF', paddingVertical: 24 }, grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 13 }, tile: { width: '48.5%', minHeight: 145, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E6EAF2', borderRadius: 15, padding: 13, marginBottom: 9 }, tileIcon: { color: '#004CDC', fontSize: 20 }, tileTitle: { color: '#111C2D', fontSize: 13, fontWeight: '800', marginTop: 6 }, postText: { color: '#111C2D', fontSize: 14, lineHeight: 21, marginTop: 10 }, commentList: { marginTop: 10, borderTopWidth: 1, borderTopColor: '#E6EAF2', paddingTop: 5 }, comment: { paddingVertical: 5, paddingHorizontal: 9, backgroundColor: '#F5F7FB', borderRadius: 9, marginTop: 5 }, commentAuthor: { color: '#111C2D', fontWeight: '800' }, commentComposer: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 10 }, send: { width: 43, height: 43, borderRadius: 13, backgroundColor: '#004CDC', justifyContent: 'center', alignItems: 'center' }, sendText: { color: '#FFF', fontSize: 18, fontWeight: '900' }, avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#DBE6FF', alignItems: 'center', justifyContent: 'center' }, avatarText: { color: '#004CDC', fontWeight: '900' },
});
