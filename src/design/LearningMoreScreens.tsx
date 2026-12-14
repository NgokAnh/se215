import React, { useEffect, useState } from 'react';
import { Modal, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { learningMoreAssets } from './LearningMoreAssets';
import { LView, LText, LImage, LearningContext, type LearningInteraction } from './LearningMoreNative';
type Props = {
  screen: string;
  go: (frameId: string) => void;
};
const STORAGE = '@universe/learning-more/v1';
const taskCards = ['1:6292', '1:6324', '1:6359', '1:6395'];
const taskNames = ['Nộp source code Đồ án BLoC Di động', 'Bài tập trắc nghiệm Cây AVL & Đồ thị', 'Slide thuyết trình Giao thức TCP/UDP', 'Đọc trước Chương 5: Mã hóa bất đối'];
const completeButtons = ['1:6295', '1:6327', '1:6362', '1:6398'];
const topicsDefault = ['Danh sách liên kết', 'Ngăn xếp và hàng đợi', 'Cây nhị phân tìm kiếm', 'Cây AVL', 'Bảng băm', 'Đồ thị'];
const fonts = {
  fontFamily: 'BeVietnamPro-Regular',
  color: '#111c2d'
};
const frameComponents: Record<string, React.ComponentType> = {
  '1:6182': LearningFrame_1_6182,
  '1:6486': LearningFrame_1_6486,
  '1:6781': LearningFrame_1_6781,
  '1:7018': LearningFrame_1_7018,
  '1:7798': LearningFrame_1_7798,
  '1:8086': LearningFrame_1_8086,
  '1:8431': LearningFrame_1_8431,
  '52:272': LearningFrame_52_272
};
export default function GroupScreens({
  screen,
  go
}: Props) {
  const [selected, setSelected] = useState<Record<string, boolean>>({}),
    [hidden, setHidden] = useState<Record<string, boolean>>({}),
    [text, setText] = useState<Record<string, string>>({});
  const [modal, setModal] = useState(''),
    [input, setInput] = useState(''),
    [query, setQuery] = useState(''),
    [tasks, setTasks] = useState<string[]>([]),
    [topics, setTopics] = useState(topicsDefault),
    [done, setDone] = useState<string[]>([]),
    [saved, setSaved] = useState<string[]>([]),
    [reminder, setReminder] = useState(true),
    [ready, setReady] = useState(false),
    [period, setPeriod] = useState(false),
    [exam, setExam] = useState('Cấu trúc dữ liệu và giải thuật'),
    [plan, setPlan] = useState(false),
    [timer, setTimer] = useState<number | null>(null),
    [taskFilter, setTaskFilter] = useState('all');
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE).then(raw => {
      if (raw && active) {
        const v = JSON.parse(raw);
        setTasks(v.tasks ?? []);
        setTopics(v.topics ?? topicsDefault);
        setDone(v.done ?? []);
        setSaved(v.saved ?? []);
        setReminder(v.reminder ?? true);
        setPlan(v.plan ?? false);
        setExam(v.exam ?? 'Cấu trúc dữ liệu và giải thuật');
      }
    }).catch(() => {}).finally(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (ready) AsyncStorage.setItem(STORAGE, JSON.stringify({
      tasks,
      topics,
      done,
      saved,
      reminder,
      plan,
      exam
    })).catch(() => {});
  }, [ready, tasks, topics, done, saved, reminder, plan, exam]);
  useEffect(() => {
    if (timer === null || timer <= 0) return;
    const id = setInterval(() => setTimer(t => t === null ? null : Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [timer]);
  const notify = (message: string) => {
    setModal(message);
    setInput('');
  };
  const toggle = (id: string) => setSelected(v => ({
    ...v,
    [id]: !v[id]
  }));
  const onAction: LearningInteraction['onAction'] = (id, name, label) => {
    if (name === 'search') {
      setQuery(label);
      return;
    }
    if (/quay lại/i.test(name)) {
      go(screen === '1:7798' || screen === '1:6781' ? '1:6486' : screen === '1:7018' ? '1:1419' : '1:611');
      return;
    }
    if (/Chia sẻ|Xuất PDF|Tải báo cáo|Xuất file/.test(name + ' ' + label)) {
      void Share.share({
        title: 'UniVerse • Học tập',
        message: screen === '1:7798' ? 'IT008 • Lập trình Thiết bị Di động\nĐiểm tổng kết dự kiến: 8,9/10. Mục tiêu A: cuối kỳ ≥ 8,2.' : screen === '1:8086' ? 'Quiz BLoC Pattern: 8/10 câu đúng • 80% chính xác.' : 'Ghi chú ôn tập: BLoC tách UI, nghiệp vụ và dữ liệu; Event → State. Luyện tập cùng UniVerse.'
      }).catch(() => notify('Không thể mở bảng chia sẻ trên thiết bị này.'));
      return;
    }
    if (/Đánh dấu bài học/.test(name)) {
      toggle(id);
      setSaved(v => v.includes(screen) ? v.filter(x => x !== screen) : [...v, screen]);
      return;
    }
    if (completeButtons.includes(id)) {
      const card = taskCards[completeButtons.indexOf(id)];
      setDone(v => v.includes(card) ? v.filter(x => x !== card) : [...v, card]);
      return;
    }
    if (name === 'Remove topic') {
      setTopics(v => v.filter(x => x !== label));
      return;
    }
    if (id === '52:302') {
      setReminder(v => !v);
      return;
    }
    if (/Thêm chủ đề|Thêm nhiệm vụ|Đổi kỳ thi|Đổi môn|Mô phỏng điểm thi/.test(label)) {
      notify(label);
      return;
    }
    if (/Giữ lịch cũ/.test(label)) {
      go('1:293');
      return;
    }
    if (/Áp dụng kế hoạch/.test(label)) {
      setPlan(true);
      notify('Đã áp dụng kế hoạch ôn tập. Lịch ôn và lời nhắc được lưu trên thiết bị.');
      return;
    }
    if (/Bật Pomodoro/.test(label)) {
      setTimer(25 * 60);
      notify('Pomodoro 25 phút đang chạy. Tập trung vào một nhiệm vụ, sau đó nghỉ 5 phút.');
      return;
    }
    if (/Tìm kiếm/.test(name)) {
      notify('Tìm nhiệm vụ');
      return;
    }
    if (/Bộ lọc/.test(name)) {
      notify('Lọc nhiệm vụ');
      return;
    }
    if (/Tùy chọn/.test(name)) {
      notify('Tùy chọn học tập');
      return;
    }
    if (screen === '1:6182' && ['1:6274', '1:6276', '1:6278', '1:6280'].includes(id)) {
      const filter = id === '1:6276' ? 'urgent' : id === '1:6278' ? 'week' : id === '1:6280' ? 'done' : 'all';
      setTaskFilter(filter);
      setSelected(Object.fromEntries(['1:6274', '1:6276', '1:6278', '1:6280'].map(x => [x, x === id])));
      return;
    }
    if (id === '1:6419') {
      toggle(id);
      return;
    }
    if (screen === '1:8086' && ['1:8117', '1:8119', '1:8123', '1:8127'].includes(id)) {
      setSelected(Object.fromEntries(['1:8117', '1:8119', '1:8123', '1:8127'].map(x => [x, x === id])));
      setHidden({
        '1:8235': id === '1:8123',
        '1:8308': id === '1:8123' || id === '1:8127',
        '1:8376': id === '1:8119' || id === '1:8127'
      });
      return;
    }
    if (id === '1:8535' || id === '1:8537') {
      setPeriod(id === '1:8537');
      setSelected({
        '1:8535': id === '1:8535',
        '1:8537': id === '1:8537'
      });
      return;
    }
    if (id === '1:7894' || id === '1:7896' || id === '1:7898') {
      setSelected({
        [id]: true
      });
      setHidden({
        '1:7900': id !== '1:7894',
        '1:7969': id === '1:7898',
        '1:8021': id === '1:7898'
      });
      if (id === '1:7898') notify('Chuyên cần: 10/10 buổi đã điểm danh • 1 lượt phát biểu • Đã chốt.');
      return;
    }
    if (/Đặt lịch nhắc/.test(label)) {
      setReminder(true);
      go('52:272');
      return;
    }
    if (/Tạo lộ trình/.test(label)) {
      go('52:272');
      return;
    }
    if (/Tạo.*[Ff]lashcard|Luyện ngay|Ôn ngay|phiên ôn tập/.test(label)) {
      go('1:1652');
      return;
    }
    if (/Quiz|quiz|Làm lại|Luyện câu hỏi khó/.test(label)) {
      go('1:1765');
      return;
    }
    if (/Lưu & Hoàn tất/.test(label)) {
      setSaved(v => [...new Set([...v, 'quiz-results'])]);
      go('1:8431');
      return;
    }
    if (/Lưu sổ tay/.test(label)) {
      setSaved(v => [...new Set([...v, id])]);
      notify('Đã lưu lời giải vào sổ tay ôn thi trên thiết bị.');
      return;
    }
    if (/Nhiệm vụ/.test(label)) {
      go('1:6182');
      return;
    }
    if (label === 'Điểm số') {
      go('1:7798');
      return;
    }
    if (label.startsWith('Tài liệu')) {
      go('1:1419');
      return;
    }
    if (/Đề cương|Slide|Mở tài liệu mẫu|Học tiếp|Xem chi tiết|Xem Code/.test(label)) {
      go('1:7018');
      return;
    }
    if (/Tổng quan/.test(label)) {
      toggle(id);
      return;
    }
    if (/Điểm danh/.test(label)) {
      notify('Điểm danh QR • Lập trình Thiết bị Di động\nBuổi học: Thứ 5, 07:30–10:30 • B1.02\nBản demo: xác nhận có mặt tại lớp.');
      return;
    }
    if (/Nhóm Zalo|Meet online/.test(label)) {
      notify(label + '\nLớp IT008 • TS. Nguyễn Nhật Hải\nBản demo chưa kết nối liên kết lớp học.');
      return;
    }
    if (/Sao chép/.test(label)) {
      notify('counter_bloc.dart\nclass CounterBloc extends Bloc<CounterEvent, int> {\n  CounterBloc() : super(0) {\n    on<Increment>((event, emit) => emit(state + 1));\n  }\n}\nBạn có thể chọn và sao chép đoạn mã này.');
      return;
    }
    if (name === 'Input') {
      toggle(id);
      return;
    }
    if (/trích xuất/.test(label)) {
      notify('Văn bản đã trích xuất\nClean Architecture: Entities là hạt nhân quan trọng nhất, độc lập hoàn toàn với UI, cơ sở dữ liệu và framework. Domain định nghĩa UseCases và Repository interfaces. Data triển khai Repository, kết nối nguồn dữ liệu.');
      return;
    }
    if (/Quét đề cương/.test(label)) {
      notify('Quét đề cương AI\nBản demo: đã nhận diện 3 mốc học tập từ đề cương IT008.');
      return;
    }
    if (/Tải file mã nguồn/.test(label)) {
      notify('Tài liệu bổ trợ • Flutter Shopping Cart với BLoC\nMã nguồn mẫu chưa được cung cấp trong bản demo.');
      return;
    }
    if (/Article - Task Card/.test(name)) {
      notify(label);
      return;
    }
    if (/Hỏi|UniBot|Giải thích|Gửi câu hỏi|Xem test/.test(name + ' ' + label)) {
      notify((query ? 'Câu hỏi: ' + query + '\n\n' : '') + 'UniBot • Minh họa\nBLoC tiếp nhận Event, xử lý nghiệp vụ rồi phát State. BlocBuilder dựng giao diện; buildWhen giới hạn lần dựng lại. BlocListener xử lý side-effects. Đóng BLoC khi không còn sử dụng để giải phóng StreamController.');
      return;
    }
    toggle(id);
    notify(label || 'Đã cập nhật lựa chọn học tập.');
  };
  const effectiveHidden = {
    ...hidden
  };
  if (screen === '1:6182') {
    taskCards.forEach((id, i) => {
      effectiveHidden[id] = taskFilter === 'urgent' && i > 1 || taskFilter === 'week' && i < 2 || taskFilter === 'done' && !done.includes(id) || !!query && !taskNames[i].toLowerCase().includes(query.toLowerCase());
    });
  }
  const replacements: Record<string, React.ReactNode> = {};
  completeButtons.forEach((id, i) => {
    if (done.includes(taskCards[i])) replacements[id] = <Text style={{
      color: '#004cdc',
      fontSize: 18
    }}>✓</Text>;
  });
  if (screen === '52:272') {
    replacements['52:360'] = <View style={{
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      width: "100%"
    }}>{topics.map((topic, i) => <Pressable key={topic} accessibilityLabel={'Bỏ chủ đề ' + topic} onPress={() => setTopics(v => v.filter(x => x !== topic))} style={ui.chip}><Text style={[fonts, {
          fontSize: 12
        }]}>{i < 2 ? '✓ ' : ''}{topic}{i < 2 ? '  Đã ôn' : ''}　×</Text></Pressable>)}</View>;
    replacements['52:302'] = <View style={{
      width: 52,
      height: 32,
      padding: 4,
      borderRadius: 32,
      backgroundColor: reminder ? '#004cdc' : '#777b8c',
      alignItems: reminder ? 'flex-end' : 'flex-start'
    }}><View style={{
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: 'white'
      }} /></View>;
  }
  if (screen === '1:8431' && period) replacements['1:8548'] = <View style={{
    flexDirection: 'row',
    height: 150,
    width: '100%',
    alignItems: 'flex-end',
    justifyContent: 'space-around'
  }}>{[68, 95, 82, 120].map((h, i) => <View key={i} style={{
      alignItems: 'center',
      gap: 8
    }}><View style={{
        height: h,
        width: 32,
        borderRadius: 6,
        overflow: 'hidden',
        backgroundColor: '#00675e',
        justifyContent: 'flex-end'
      }}><View style={{
          height: h * .55,
          backgroundColor: '#004cdc'
        }} /></View><Text style={[fonts, {
        fontSize: 11
      }]}>Tuần {i + 1}</Text></View>)}</View>;
  const frameText = {
    ...text
  };
  if (period) frameText['1:8504'] = '48h 20p';
  const Frame = frameComponents[screen];
  return <LearningContext.Provider value={{
    onAction,
    selected,
    text: frameText,
    hidden: effectiveHidden,
    replacements
  }}><View style={{
      width: '100%',
      backgroundColor: '#f9f9ff'
    }}>{Frame ? <Frame /> : <Text style={fonts}>Không tìm thấy màn học tập.</Text>}
 {screen === '1:6182' && tasks.map(task => <Pressable key={task} onPress={() => setTasks(v => v.filter(x => x !== task))} style={[ui.extra, {
        marginHorizontal: 16
      }]}><Text style={fonts}>□ {task}</Text><Text style={[fonts, {
          fontSize: 11,
          color: '#434655'
        }]}>Nhiệm vụ mới • Chạm để hoàn thành</Text></Pressable>)}
 {screen === '1:6182' && selected['1:6419'] && <View style={ui.extra}><Text style={fonts}>✓ Nộp bài Lab 3{'\n'}✓ Ôn tập Widget Tree{'\n'}✓ Hoàn thành Quiz Chương 2</Text></View>}
 {timer !== null && <Pressable onPress={() => setTimer(null)} style={ui.extra}><Text style={[fonts, {
          color: '#004cdc'
        }]}>Pomodoro　{Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}　Dừng phiên</Text></Pressable>}
 <Modal visible={!!modal} transparent animationType="fade" onRequestClose={() => setModal('')}><View style={ui.scrim}><View style={ui.dialog}><Text selectable style={[fonts, {
              fontSize: 15,
              lineHeight: 23
            }]}>{modal}</Text>
 {/^(Thêm nhiệm vụ|Thêm chủ đề|Đổi kỳ thi|Đổi môn|Mô phỏng điểm thi|Tìm nhiệm vụ)$/.test(modal) && <TextInput autoFocus value={input} onChangeText={setInput} accessibilityLabel={modal} placeholder={modal === 'Mô phỏng điểm thi' ? 'Nhập điểm cuối kỳ (0–10)' : 'Nhập nội dung…'} keyboardType={modal === 'Mô phỏng điểm thi' ? 'decimal-pad' : 'default'} style={ui.input} />}
 {modal === 'Mô phỏng điểm thi' && input !== '' && <Text style={fonts}>Điểm tổng kết dự kiến: {(1 + 1.8 + 2.76 + Math.min(10, Math.max(0, Number(input.replace(',', '.')) || 0)) * .4).toFixed(2)} / 10</Text>}
 {modal === 'Lọc nhiệm vụ' && ['Tất cả', 'Gấp hôm nay', 'Tuần này', 'Đã xong'].map((label, i) => <Pressable key={label} style={ui.chip} onPress={() => {
              onAction(['1:6274', '1:6276', '1:6278', '1:6280'][i], 'Button', label);
              setModal('');
            }}><Text style={fonts}>{label}</Text></Pressable>)}
 {modal === 'Tùy chọn học tập' && <Pressable style={ui.chip} onPress={() => {
              setModal('');
              go('52:272');
            }}><Text style={fonts}>Lập kế hoạch ôn tập</Text></Pressable>}
 <View style={{
              flexDirection: 'row',
              gap: 10,
              justifyContent: 'flex-end'
            }}><Pressable style={ui.chip} onPress={() => setModal('')}><Text style={{
                  ...fonts,
                  color: '#004cdc'
                }}>Đóng</Text></Pressable><Pressable style={[ui.chip, {
                backgroundColor: '#004cdc'
              }]} onPress={() => {
                if (modal === 'Thêm nhiệm vụ' && input.trim()) setTasks(v => [...new Set([...v, input.trim()])]);
                if (modal === 'Thêm chủ đề' && input.trim()) setTopics(v => [...new Set([...v, input.trim()])]);
                if (modal === 'Tìm nhiệm vụ') setQuery(input);
                if (modal === 'Đổi kỳ thi' && input.trim()) {
                  setExam(input.trim());
                  setText(v => ({
                    ...v,
                    '52:278': input.trim()
                  }));
                }
                if (modal === 'Đổi môn' && input.trim()) setText(v => ({
                  ...v,
                  '1:7807': input.trim()
                }));
                if (modal.startsWith('Điểm danh')) setText(v => ({
                  ...v,
                  '1:6605': 'Đã điểm danh'
                }));
                if (modal.startsWith('Quét đề cương')) setTasks(v => [...new Set([...v, 'Ôn tập BLoC Pattern', 'Hoàn thành Lab 4', 'Chuẩn bị thi cuối kỳ'])]);
                setModal('');
              }}><Text style={{
                  ...fonts,
                  color: 'white'
                }}>Xác nhận</Text></Pressable></View>
 </View></View></Modal></View></LearningContext.Provider>;
}
const ui = StyleSheet.create({
  chip: {
    backgroundColor: '#e7eeff',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 24
  },
  extra: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    margin: 12,
    gap: 8
  },
  scrim: {
    flex: 1,
    backgroundColor: '#111c2d66',
    justifyContent: 'center',
    padding: 24
  },
  dialog: {
    backgroundColor: '#f9f9ff',
    borderRadius: 24,
    padding: 24,
    gap: 18,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center'
  },
  input: {
    ...fonts,
    backgroundColor: 'white',
    padding: 14,
    borderWidth: 1,
    borderColor: '#c3c6d7',
    borderRadius: 12
  }
});
function LearningFrame_1_6182() {
  return <LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start relative  w-full pb-[20px]" node="1:6182" name="14. Nhiệm vụ học tập & Deadline"><LView className=" backdrop-blur-[24px] content-stretch drop-shadow-[0px_1px_4px_#0000000a] flex flex-col items-start    relative w-full" node="1:6442" name="Header">
        <LView className="absolute bg-[var(--nền\/màn,#f9f9ff)] inset-0 opacity-80" node="52:6889" name="Nền" />
        <LView className="content-stretch flex h-[64px] items-center justify-between px-[16px] relative shrink-0 w-full" node="1:6443" name="Container">
          <LView className="content-stretch flex gap-[8px] items-center relative shrink-0" node="1:6444" name="Container">
            <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[36px]" node="1:6445" name="Background+Shadow">
              <LView className="relative shrink-0 size-[18.333px]" node="1:6446" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["0f688128f108b6e7.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6448" name="Container">
              <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:6449" name="Container">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.55px] whitespace-nowrap" node="1:6450">
                  <LText className="leading-[14px]" node="1:6450">UniVerse AI • UIT</LText>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6451" name="Heading 1">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6452">
                  <LText className="leading-[22px]" node="1:6452">Nhiệm vụ</LText>
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:6453" name="Container">
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:6454" name="Button - Tìm kiếm" action={true} label="">
              <LView className="relative shrink-0 size-[16.5px]" node="1:6455" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["738b621fd2f41ec6.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:6457" name="Button - Bộ lọc" action={true} label="">
              <LView className="relative shrink-0 size-[16.5px]" node="1:6458" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["ea67a3aea6c810ce.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col h-[32px] items-start pl-[6px] relative shrink-0 w-[38px]" node="1:6460" name="Margin">
              <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[32px]" node="1:6461" name="Background">
                <LView className="relative shrink-0 size-[12px]" node="1:6462" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2bb1ac0568df24a4.svg"]} />
                </LView>
              </LView>
            </LView>
          </LView>
        </LView>
      </LView><LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start pb-[20px]  relative shrink-0 w-full" node="1:6183" name="Main">
        <LView className="flex flex-col w-full" node="1:6184" name="Container"><LView className=" content-stretch flex flex-col items-start  pt-[12px] px-[16px]   relative w-full" node="1:6185" name="Top Stats Banner & Mascot Delight">
            <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex flex-col items-start overflow-clip p-[16px] relative rounded-[var(--bo-góc\/12,12px)] shadow-[0px_1px_2px_0px_#0000000d] shrink-0 w-full" node="1:6186" name="Background+Shadow">
              <LView className="absolute bg-[var(--nền\/chọn,#dce1ff)] blur-[40px] bottom-[-24px] opacity-30 right-[-24px] rounded-[var(--bo-góc\/tròn,9999px)] size-[128px]" node="1:6187" name="Subtle background ambient element" />
              <LView className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" node="1:6188" name="Container">
                <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6189" name="Container">
                  <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex gap-[4px] items-center px-[8px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6190" name="Background">
                    <LView className="relative shrink-0 size-[11.667px]" node="1:6191" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["af515f84c43b186f.svg"]} />
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6193" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/chữ-trên-nền-chọn,#00164e)] tracking-[0.22px] whitespace-nowrap" node="1:6194">
                        <LText className="leading-[14px]" node="1:6194">Mã: TM-01 • Học kỳ 2</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6195" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:6196">
                      <LText className="leading-[14px]" node="1:6196">UIT Smart Tracker</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start pt-[6px] relative shrink-0 w-full" node="1:6197" name="Margin">
                  <LView className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" node="1:6198" name="Container">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:6199" name="Heading 2">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[22px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[-0.33px] w-full" node="1:6200">
                        <LText className="leading-[28px]" node="1:6200">{`Nhiệm vụ & Hạn nộp`}</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:6201" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="1:6202">
                        <LText className="leading-[18px]" node="1:6202">Quản lý thông minh cùng UniBot Deadline Tracker</LText>
                      </LView>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start pt-[12px] relative shrink-0 w-full" node="1:6203" name="Metric Badges Row:margin">
                  <LView className="content-stretch flex gap-[8px] items-start justify-center relative shrink-0 w-full" node="1:6204" name="Metric Badges Row">
                    <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-[1_0_0] flex-col items-center justify-center min-w-px p-[8px] relative rounded-[var(--bo-góc\/12,12px)]" node="1:6205" name="Metric 1: Urgency Alert">
                      <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6206" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[30px] text-[color:var(--lỗi\/mặc-định,#ba1a1a)] text-center tracking-[-0.6px] whitespace-nowrap" node="1:6207">
                          <LText className="leading-[30px]" node="1:6207">03</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start pt-[4px] relative shrink-0" node="1:6208" name="Margin">
                        <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6209" name="Container">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6210">
                            <LText className="leading-[14px]" node="1:6210">{`Gấp (<48h)`}</LText>
                          </LView>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col h-[10px] items-start pt-[4px] relative shrink-0 w-[6px]" node="1:6211" name="Margin">
                        <LView className="bg-[var(--lỗi\/mặc-định,#ba1a1a)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[6px]" node="1:6212" name="Background" />
                      </LView>
                    </LView>
                    <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-[1_0_0] flex-col items-center justify-center min-w-px p-[8px] relative rounded-[var(--bo-góc\/12,12px)]" node="1:6213" name="Metric 2: In-Progress">
                      <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6214" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[30px] text-[color:var(--chính\/mặc-định,#004cdc)] text-center tracking-[-0.6px] whitespace-nowrap" node="1:6215">
                          <LText className="leading-[30px]" node="1:6215">07</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start pt-[4px] relative shrink-0" node="1:6216" name="Margin">
                        <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6217" name="Container">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6218">
                            <LText className="leading-[14px]" node="1:6218">Đang làm</LText>
                          </LView>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col h-[10px] items-start pt-[4px] relative shrink-0 w-[6px]" node="1:6219" name="Margin">
                        <LView className="bg-[var(--chính\/mặc-định,#004cdc)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[6px]" node="1:6220" name="Background" />
                      </LView>
                    </LView>
                    <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-[1_0_0] flex-col items-center justify-center min-w-px p-[8px] relative rounded-[var(--bo-góc\/12,12px)]" node="1:6221" name="Metric 3: Completed">
                      <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6222" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[30px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] text-center tracking-[-0.6px] whitespace-nowrap" node="1:6223">
                          <LText className="leading-[30px]" node="1:6223">18</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start pt-[4px] relative shrink-0" node="1:6224" name="Margin">
                        <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6225" name="Container">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6226">
                            <LText className="leading-[14px]" node="1:6226">Hoàn thành</LText>
                          </LView>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col h-[10px] items-start pt-[4px] relative shrink-0 w-[6px]" node="1:6227" name="Margin">
                        <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[6px]" node="1:6228" name="Background" />
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView><LView className=" content-stretch flex flex-col items-start  pt-[12px] px-[16px]   relative w-full" node="1:6229" name="UniBot Smart Focus Copilot Card:margin">
            <LView className="bg-[var(--ai\/nền,#eaddff)] content-stretch flex flex-col items-start overflow-clip p-[16px] relative rounded-[var(--bo-góc\/16,16px)] shadow-[0px_4px_6px_-1px_#0000001a,0px_2px_4px_-2px_#0000001a] shrink-0 w-full" node="1:6230" name="UniBot Smart Focus Copilot Card">
              <LView className="absolute bg-[var(--nền\/thẻ,white)] blur-[24px] opacity-10 right-[-32px] rounded-[var(--bo-góc\/tròn,9999px)] size-[144px] top-[-32px]" node="1:6231" name="Glow ambient overlay" />
              <LView className="content-stretch flex gap-[12px] items-start relative shrink-0 w-full" node="1:6232" name="Container">
                <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[40px]" node="1:6233" name="Robot Mini Avatar">
                  <LView className="h-[19px] relative shrink-0 w-[22px]" node="1:6234" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["dfb329e2d75aa6fb.svg"]} />
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative" node="1:6236" name="Container">
                  <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:6237" name="Container">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6238" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] tracking-[0.6px] whitespace-nowrap" node="1:6239">
                        <LText className="leading-[16px]" node="1:6239">UniBot đề xuất</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start px-[6px] py-[2px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0" node="1:6240" name="Overlay">
                      <LView className="absolute bg-[var(--nền\/thẻ,white)] inset-0 opacity-20 rounded-[var(--bo-góc\/8,8px)]" node="52:6891" name="Nền" />
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] whitespace-nowrap" node="1:6241">
                        <LText className="leading-[15px]" node="1:6241">AI đề xuất</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:6242" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] w-full" node="1:6243">
                      <LText className="mb-0" node="1:6243">
                        <LText className="leading-[18px]">{`Ưu tiên nộp `}</LText>
                        <LText className="[text-decoration-skip-ink:none] [text-underline-position:from-font] [word-break:break-word] decoration-[#ffffff80] decoration-[1px] decoration-solid font-['Be_Vietnam_Pro:Bold'] leading-[18px] not-italic underline">Báo cáo đồ án Di động</LText>
                        <LText className="leading-[18px]">{` (còn 14`}</LText>
                      </LText>
                      <LText className="leading-[18px] mb-0" node="1:6243">giờ). Hãy dành 2 giờ chiều nay để kiểm tra</LText>
                      <LText className="leading-[18px]" node="1:6243">test cases và đóng gói mã nguồn!</LText>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col gap-[6px] items-start justify-center pt-[8px] relative shrink-0 w-full" node="1:6244" name="Container">
                    <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[4px] items-center px-[12px] py-[6px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6245" name="Button" action={true} label="Bật Pomodoro 25p ⏱️">
                      <LView className="h-[14px] relative shrink-0 w-[12px]" node="1:6246" name="Container">
                        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["45224c8785deb992.svg"]} />
                      </LView>
                      <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6248" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6249">
                          <LText className="leading-[16px]" node="1:6249">Bật Pomodoro 25p ⏱️</LText>
                        </LView>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex gap-[4px] items-center px-[12px] py-[6px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6250" name="Button" action={true} label="Mở tài liệu mẫu">
                      <LView className="absolute bg-[var(--nền\/thẻ,white)] inset-0 opacity-15 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6890" name="Nền" />
                      <LView className="h-[10.667px] relative shrink-0 w-[14.667px]" node="1:6251" name="Container">
                        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["4bf4ae73a39bc369.svg"]} />
                      </LView>
                      <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6253" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6254">
                          <LText className="leading-[16px]" node="1:6254">Mở tài liệu mẫu</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView><LView className=" content-stretch flex flex-col items-start  pt-[12px] px-[16px]   relative w-full" node="1:6255" name="Weekly Progress Strip Chart:margin">
            <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex items-center justify-between p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6256" name="Weekly Progress Strip Chart">
              <LView className="content-stretch flex gap-[8px] items-center relative shrink-0" node="1:6257" name="Container">
                <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/8,8px)] shrink-0 size-[36px]" node="1:6258" name="Background">
                  <LView className="h-[14.167px] relative shrink-0 w-[18.333px]" node="1:6259" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["762181c0b93c0812.svg"]} />
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" node="1:6261" name="Container">
                  <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:6262" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] whitespace-nowrap" node="1:6263">
                      <LText className="leading-[16px]" node="1:6263">Tiến độ tuần 08: 72%</LText>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6264" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:6265">
                      <LText className="leading-[18px]" node="1:6265">Đã giải quyết 4/6 mục tiêu lớn</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start justify-center relative shrink-0 size-[44px]" node="1:6266" name="Mini SVG Progress Ring">
                <LView className="flex h-[44px] items-center justify-center relative shrink-0 w-full" node="1:6267">
                  <LView className="-rotate-90 flex-none h-[100cqw]">
                    <LView className="h-full overflow-clip relative w-[44px]" name="SVG">
                      <LView className="absolute inset-[5.79%]" node="1:6268" name="Vector">
                        <LView className="absolute inset-[-5.5%]">
                          <LImage alt="" className="block max-w-none size-full" src={learningMoreAssets["8834d8f9f56ccb0a.svg"]} />
                        </LView>
                      </LView>
                      <LView className="absolute inset-[5.79%_5.81%_5.84%_6.57%]" node="1:6269" name="Vector">
                        <LView className="absolute inset-[-5.5%_-5.55%]">
                          <LImage alt="" className="block max-w-none size-full" src={learningMoreAssets["9c43f848c7baa05b.svg"]} />
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
                <LView className="absolute content-stretch flex inset-0 items-center justify-center" node="1:6270" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6271">
                    <LText className="leading-[14px]" node="1:6271">72%</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView><LView className=" content-stretch flex flex-col items-start  pt-[16px] px-[16px]   relative w-full" node="1:6272" name="Segmented Filter Tabs:margin">
            <LView className="flex gap-[8px] items-center w-full py-[4px]" node="1:6273" name="Horizontal Scroll">
              <LView className="  bg-[var(--chính\/mặc-định,#004cdc)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col items-center justify-center  px-[12px] py-[6px] rounded-[var(--bo-góc\/tròn,9999px)]  relative" node="1:6274" name="Button" action={true} label="Tất cả (10)">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6275">
                  <LText className="leading-[16px]" node="1:6275">Tất cả (10)</LText>
                </LView>
              </LView>
              <LView className="  bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-col items-center justify-center  px-[12px] py-[6px] rounded-[var(--bo-góc\/tròn,9999px)]  relative" node="1:6276" name="Button" action={true} label="Gấp / Hôm nay (2)">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6277">
                  <LText className="leading-[16px]" node="1:6277">Gấp / Hôm nay (2)</LText>
                </LView>
              </LView>
              <LView className="  bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-col items-center justify-center  px-[12px] py-[6px] rounded-[var(--bo-góc\/tròn,9999px)]  relative" node="1:6278" name="Button" action={true} label="Tuần này (4)">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6279">
                  <LText className="leading-[16px]" node="1:6279">Tuần này (4)</LText>
                </LView>
              </LView>
              <LView className="  bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-col items-center justify-center  px-[12px] py-[6px] rounded-[var(--bo-góc\/tròn,9999px)]  relative" node="1:6280" name="Button" action={true} label="Đã xong (18)">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6281">
                  <LText className="leading-[16px]" node="1:6281">Đã xong (18)</LText>
                </LView>
              </LView>
            </LView>
          </LView><LView className=" content-stretch flex flex-col items-start  pt-[16px]   relative w-full" node="1:6282" name="Task Groups Section:margin">
            <LView className="content-stretch flex flex-col gap-[20px] items-start px-[16px] relative shrink-0 w-full" node="1:6283" name="Task Groups Section">
              <LView className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" node="1:6284" name="Section - GROUP 1: Urgent">
                <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6285" name="Container">
                  <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:6286" name="Container">
                    <LView className="bg-[var(--lỗi\/mặc-định,#ba1a1a)] h-[10px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-[9.09px]" node="1:6287" name="Background" />
                    <LView className="content-stretch flex flex-col items-start pr-[9.89px] relative shrink-0" node="1:6288" name="Heading 3">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6289">
                        <LText className="leading-[22px] mb-0" node="1:6289">{`Hạn chót khẩn cấp (Hôm nay & Ngày`}</LText>
                        <LText className="leading-[22px]" node="1:6289">mai)</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--lỗi\/nền,#ffdad6)] content-stretch flex flex-col items-start pl-[8px] pr-[15.67px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6290" name="Background">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)] tracking-[0.22px] whitespace-nowrap" node="1:6291">
                      <LText className="leading-[14px] mb-0" node="1:6291">2</LText>
                      <LText className="leading-[14px]" node="1:6291">bài</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col items-start p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6292" name="Article - Task Card 1: Source code Mobile" action={true} label="Ưu tiên cao Lập trình di động Nộp source code Đồ án BLoC Di động 23:59 Hôm nay (còn 14 giờ) Slide báo cáo final.pdf • GitHub repo URL UniBot đã review cấu trúc mã nguồn Xem test →">
                  <LView className="content-stretch flex gap-[8px] items-start relative shrink-0 w-full" node="1:6293" name="Container">
                    <LView className="content-stretch flex flex-col h-[26px] items-start pt-[2px] relative shrink-0 w-[24px]" node="1:6294" name="Button - Đánh dấu hoàn thành:margin">
                      <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/8,8px)] shrink-0 size-[24px]" node="1:6295" name="Button - Đánh dấu hoàn thành" action={true} label="">
                        <LView className="h-[9.019px] relative shrink-0 w-[12.225px]" node="1:6296" name="Container">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2f441dacee439077.svg"]} />
                        </LView>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative" node="1:6298" name="Container">
                      <LView className="content-center flex flex-wrap gap-[6px] items-center relative shrink-0 w-full" node="1:6299" name="Container">
                        <LView className="bg-[var(--lỗi\/nền,#ffdad6)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6300" name="Background">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)] tracking-[0.22px] whitespace-nowrap" node="1:6301">
                            <LText className="leading-[14px]" node="1:6301">Ưu tiên cao</LText>
                          </LView>
                        </LView>
                        <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6302" name="Background">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/nhấn,#003baf)] tracking-[0.22px] whitespace-nowrap" node="1:6303">
                            <LText className="leading-[14px]" node="1:6303">Lập trình di động</LText>
                          </LView>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6304" name="Heading 4">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] w-full" node="1:6305">
                          <LText className="leading-[22px]" node="1:6305">Nộp source code Đồ án BLoC Di động</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:6306" name="Container">
                        <LView className="h-[13.1px] relative shrink-0 w-[14.2px]" node="1:6307" name="Container">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["e7c830ad681c28f8.svg"]} />
                        </LView>
                        <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6309" name="Container">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--lỗi\/mặc-định,#ba1a1a)] tracking-[0.22px] whitespace-nowrap" node="1:6310">
                            <LText className="leading-[14px]" node="1:6310">23:59 Hôm nay (còn 14 giờ)</LText>
                          </LView>
                        </LView>
                      </LView>
                      <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex flex-col gap-[4px] items-start pb-[6px] pt-[10px] px-[6px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-full" node="1:6311" name="Context Tags / Attachments">
                        <LView className="content-stretch flex gap-[4px] items-center relative shrink-0 w-full" node="1:6312" name="Container">
                          <LView className="h-[13.333px] relative shrink-0 w-[8.333px]" node="1:6313" name="Container">
                            <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["689db043c87f02d7.svg"]} />
                          </LView>
                          <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" node="1:6315" name="Container">
                            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:6316">
                              <LText className="leading-[18px]" node="1:6316">Slide báo cáo final.pdf • GitHub repo URL</LText>
                            </LView>
                          </LView>
                        </LView>
                        <LView className="content-stretch flex items-center justify-between pt-[4px] relative shrink-0 w-full" node="1:6317" name="Container">
                          <LView className="content-stretch flex gap-[4px] items-center relative shrink-0" node="1:6318" name="Container">
                            <LView className="relative shrink-0 size-[12.25px]" node="1:6319" name="Container">
                              <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["8a0e828806e829ec.svg"]} />
                            </LView>
                            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.22px] whitespace-nowrap" node="1:6321">
                              <LText className="leading-[14px]" node="1:6321">UniBot đã review cấu trúc mã nguồn</LText>
                            </LView>
                          </LView>
                          <LView className="content-stretch flex flex-col items-center justify-center relative shrink-0" node="1:6322" name="Button" action={true} label="Xem test →">
                            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] font-bold justify-center leading-[0] relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6323" style={{
                            fontVariationSettings: '"CTGR" 0, "wdth" 100'
                          }}>
                              <LText className="leading-[14px]" node="1:6323">Xem test →</LText>
                            </LView>
                          </LView>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col items-start p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6324" name="Article - Task Card 2: Quiz DSA" action={true} label="Cấu trúc dữ liệu & GT LMS Trắc nghiệm Bài tập trắc nghiệm Cây AVL & Đồ thị 12:00 Ngày mai (16/10) Đã sẵn sàng bộ 15 flashcards gợi ý công thức Luyện ngay">
                  <LView className="content-stretch flex gap-[8px] items-start relative shrink-0 w-full" node="1:6325" name="Container">
                    <LView className="content-stretch flex flex-col h-[26px] items-start pt-[2px] relative shrink-0 w-[24px]" node="1:6326" name="Button - Đánh dấu hoàn thành:margin">
                      <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/8,8px)] shrink-0 size-[24px]" node="1:6327" name="Button - Đánh dấu hoàn thành" action={true} label="">
                        <LView className="h-[9.019px] relative shrink-0 w-[12.225px]" node="1:6328" name="Container">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2f441dacee439077.svg"]} />
                        </LView>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative" node="1:6330" name="Container">
                      <LView className="content-center flex flex-wrap gap-[6px] items-center relative shrink-0 w-full" node="1:6331" name="Container">
                        <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6332" name="Background">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:6333">
                            <LText className="leading-[14px]" node="1:6333">{`Cấu trúc dữ liệu & GT`}</LText>
                          </LView>
                        </LView>
                        <LView className="bg-[var(--ai\/nền,#eaddff)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6334" name="Background">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] tracking-[0.22px] whitespace-nowrap" node="1:6335">
                            <LText className="leading-[14px]" node="1:6335">LMS Trắc nghiệm</LText>
                          </LView>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6336" name="Heading 4">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] w-full" node="1:6337">
                          <LText className="leading-[22px]" node="1:6337">{`Bài tập trắc nghiệm Cây AVL & Đồ thị`}</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex gap-[6px] items-center pb-[4px] relative shrink-0 w-full" node="1:6338" name="Container">
                        <LView className="relative shrink-0 size-[13.333px]" node="1:6339" name="Container">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["16c662fd283d6d5d.svg"]} />
                        </LView>
                        <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6341" name="Container">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:6342">
                            <LText className="leading-[14px]" node="1:6342">12:00 Ngày mai (16/10)</LText>
                          </LView>
                        </LView>
                      </LView>
                      <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex items-center justify-between p-[6px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-full flex-wrap" node="1:6343" name="AI Copilot Suggestion Pill">
                        <LView className="content-stretch flex gap-[4px] items-center overflow-clip relative shrink-0" node="1:6344" name="Container">
                          <LView className="h-[13.333px] relative shrink-0 w-[12.675px]" node="1:6345" name="Container">
                            <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["a2063605b13f9a69.svg"]} />
                          </LView>
                          <LView className="content-stretch flex flex-col items-start overflow-clip pr-[4.45px] relative shrink-0" node="1:6347" name="Container">
                            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[11px] text-[color:var(--ai\/mặc-định,#712ae2)] text-ellipsis tracking-[0.22px] whitespace-nowrap" node="1:6348">
                              <LText className="leading-[14px]" node="1:6348">Đã sẵn sàng bộ 15 flashcards gợi ý công thức</LText>
                            </LView>
                          </LView>
                        </LView>
                        <LView className="bg-[var(--ai\/mặc-định,#712ae2)] content-stretch flex flex-col items-center justify-center px-[8px] py-[4px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0" node="1:6349" name="Button" action={true} label="Luyện ngay">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6350">
                            <LText className="leading-[14px]" node="1:6350">Luyện ngay</LText>
                          </LView>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" node="1:6351" name="Section - GROUP 2: This Week">
                <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6352" name="Container">
                  <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:6353" name="Container">
                    <LView className="bg-[var(--chính\/mặc-định,#004cdc)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[10px]" node="1:6354" name="Background" />
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6355" name="Heading 3">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6356">
                        <LText className="leading-[22px]" node="1:6356">Hạn chót trong tuần</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6357" name="Background">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:6358">
                      <LText className="leading-[14px]" node="1:6358">2 bài</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col items-start p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6359" name="Article - Task Card 3: Network Slide" action={true} label="Mạng máy tính Làm nhóm (3 bạn) Slide thuyết trình Giao thức TCP/UDP Thứ Sáu, 17:00 • Nhóm đã làm 70% QS TH MN Google Drive">
                  <LView className="content-stretch flex gap-[8px] items-start relative shrink-0 w-full" node="1:6360" name="Container">
                    <LView className="content-stretch flex flex-col h-[26px] items-start pt-[2px] relative shrink-0 w-[24px]" node="1:6361" name="Button - Đánh dấu hoàn thành:margin">
                      <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/8,8px)] shrink-0 size-[24px]" node="1:6362" name="Button - Đánh dấu hoàn thành" action={true} label="">
                        <LView className="h-[9.019px] relative shrink-0 w-[12.225px]" node="1:6363" name="Container">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2f441dacee439077.svg"]} />
                        </LView>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative" node="1:6365" name="Container">
                      <LView className="content-center flex flex-wrap gap-[6px] items-center relative shrink-0 w-full" node="1:6366" name="Container">
                        <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6367" name="Background">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.22px] whitespace-nowrap" node="1:6368">
                            <LText className="leading-[14px]" node="1:6368">Mạng máy tính</LText>
                          </LView>
                        </LView>
                        <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6369" name="Background">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:6370">
                            <LText className="leading-[14px]" node="1:6370">Làm nhóm (3 bạn)</LText>
                          </LView>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6371" name="Heading 4">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] w-full" node="1:6372">
                          <LText className="leading-[22px]" node="1:6372">Slide thuyết trình Giao thức TCP/UDP</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:6373" name="Container">
                        <LView className="h-[13.333px] relative shrink-0 w-[12px]" node="1:6374" name="Container">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["9b93b3cfb0135716.svg"]} />
                        </LView>
                        <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6376" name="Container">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:6377">
                            <LText className="leading-[14px]" node="1:6377">Thứ Sáu, 17:00 • Nhóm đã làm 70%</LText>
                          </LView>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex items-center justify-between pt-[4px] relative shrink-0 w-full" node="1:6378" name="Team Avatars & Progress">
                        <LView className="content-stretch flex items-center relative shrink-0" node="1:6379" name="Container">
                          <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex items-center justify-center mr-[-8px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[28px]" node="1:6380" name="Background">
                            <LView className="-translate-y-1/2 absolute left-0 rounded-[var(--bo-góc\/tròn,9999px)] shadow-[0px_0px_0px_2px_white,0px_1px_2px_0px_#0000000d] size-[28px] top-1/2" node="1:6381" name="Overlay+Shadow" />
                            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6382">
                              <LText className="leading-[14px]" node="1:6382">QS</LText>
                            </LView>
                          </LView>
                          <LView className="content-stretch flex flex-col items-start mr-[-8px] relative shrink-0 size-[28px]" node="1:6383" name="Margin">
                            <LView className="bg-[var(--ai\/mặc-định,#712ae2)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[28px]" node="1:6384" name="Background">
                              <LView className="-translate-y-1/2 absolute left-0 rounded-[var(--bo-góc\/tròn,9999px)] shadow-[0px_0px_0px_2px_white,0px_1px_2px_0px_#0000000d] size-[28px] top-1/2" node="1:6385" name="Overlay+Shadow" />
                              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6386">
                                <LText className="leading-[14px]" node="1:6386">TH</LText>
                              </LView>
                            </LView>
                          </LView>
                          <LView className="content-stretch flex flex-col items-start relative shrink-0 size-[28px]" node="1:6387" name="Margin">
                            <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[28px]" node="1:6388" name="Background">
                              <LView className="-translate-y-1/2 absolute left-0 rounded-[var(--bo-góc\/tròn,9999px)] shadow-[0px_0px_0px_2px_white,0px_1px_2px_0px_#0000000d] size-[28px] top-1/2" node="1:6389" name="Overlay+Shadow" />
                              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6390">
                                <LText className="leading-[14px]" node="1:6390">MN</LText>
                              </LView>
                            </LView>
                          </LView>
                        </LView>
                        <LView className="content-stretch flex gap-[4px] items-center relative shrink-0" node="1:6391" name="Container">
                          <LView className="h-[10.667px] relative shrink-0 w-[13.333px]" node="1:6392" name="Container">
                            <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["76ef97edd2867f4c.svg"]} />
                          </LView>
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:6394">
                            <LText className="leading-[14px]" node="1:6394">Google Drive</LText>
                          </LView>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col items-start p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6395" name="Article - Task Card 4: Information Security Reading" action={true} label="An toàn thông tin Tự học Đọc trước Chương 5: Mã hóa bất đối Chủ Nhật, 20:00 • 32 trang PDF UniBot tóm tắt nhanh 5 phút">
                  <LView className="content-stretch flex gap-[8px] items-start relative shrink-0 w-full" node="1:6396" name="Container">
                    <LView className="content-stretch flex flex-col h-[26px] items-start pt-[2px] relative shrink-0 w-[24px]" node="1:6397" name="Button - Đánh dấu hoàn thành:margin">
                      <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/8,8px)] shrink-0 size-[24px]" node="1:6398" name="Button - Đánh dấu hoàn thành" action={true} label="">
                        <LView className="h-[9.019px] relative shrink-0 w-[12.225px]" node="1:6399" name="Container">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2f441dacee439077.svg"]} />
                        </LView>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative" node="1:6401" name="Container">
                      <LView className="content-center flex flex-wrap gap-[6px] items-center relative shrink-0 w-full" node="1:6402" name="Container">
                        <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6403" name="Background">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:6404">
                            <LText className="leading-[14px]" node="1:6404">An toàn thông tin</LText>
                          </LView>
                        </LView>
                        <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6405" name="Background">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/chữ-trên-nền-chọn,#00164e)] tracking-[0.22px] whitespace-nowrap" node="1:6406">
                            <LText className="leading-[14px]" node="1:6406">Tự học</LText>
                          </LView>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6407" name="Heading 4">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] text-ellipsis w-full" node="1:6408">
                          <LText className="leading-[22px]" node="1:6408">Đọc trước Chương 5: Mã hóa bất đối</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:6409" name="Container">
                        <LView className="relative shrink-0 size-[13.333px]" node="1:6410" name="Container">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["16c662fd283d6d5d.svg"]} />
                        </LView>
                        <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6412" name="Container">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:6413">
                            <LText className="leading-[14px]" node="1:6413">Chủ Nhật, 20:00 • 32 trang PDF</LText>
                          </LView>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex items-center pt-[2px] relative shrink-0 w-full" node="1:6414" name="Container">
                        <LView className="content-stretch flex gap-[4px] items-center relative shrink-0" node="1:6415" name="Button" action={true} label="UniBot tóm tắt nhanh 5 phút">
                          <LView className="h-[13px] relative shrink-0 w-[14.667px]" node="1:6416" name="Container">
                            <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["8d0cbf29e26c3122.svg"]} />
                          </LView>
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6418">
                            <LText className="leading-[14px]" node="1:6418">UniBot tóm tắt nhanh 5 phút</LText>
                          </LView>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-between p-[8px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6419" name="Section - GROUP 3: Completed (Collapsible Accordion) → Button" action={true} label="Đã hoàn thành tuần này (3)">
                <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:6420" name="Container">
                  <LView className="relative shrink-0 size-[16.667px]" node="1:6421" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["51ea10edeb40fb8d.svg"]} />
                  </LView>
                  <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6423" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] text-center whitespace-nowrap" node="1:6424">
                      <LText className="leading-[22px]" node="1:6424">Đã hoàn thành tuần này (3)</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="h-[6.167px] relative shrink-0 w-[10px]" node="1:6425" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["57c94c26fb2c95f2.svg"]} />
                </LView>
              </LView>
            </LView>
          </LView><LView className=" content-stretch flex flex-col items-start  pt-[24px]   relative w-full" node="1:6427" name="Interactive Floating Quick Actions Dock:margin">
            <LView className="content-stretch flex items-center justify-center px-[16px] relative shrink-0 w-full" node="1:6428" name="Interactive Floating Quick Actions Dock">
              <LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex gap-[6px] items-center p-[6px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6429" name="Background">
                <LView className="absolute inset-[0_0.41px_0.33px_0] rounded-[var(--bo-góc\/tròn,9999px)] shadow-[0px_20px_25px_-5px_#0000001a,0px_8px_10px_-6px_#0000001a]" node="1:6430" name="Overlay+Shadow" />
                <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex gap-[4px] items-center px-[12px] py-[8px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6431" name="Button - AI Syllabus / Outline Scan" action={true} label="Quét đề cương AI">
                  <LView className="h-[18.333px] relative shrink-0 w-[16.667px]" node="1:6432" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["b707a990e2184528.svg"]} />
                  </LView>
                  <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6434" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6435">
                      <LText className="leading-[16px]" node="1:6435">Quét đề cương AI</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex gap-[4px] items-center px-[16px] py-[8px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6436" name="Add Task Primary Button" action={true} label="Thêm nhiệm vụ">
                  <LView className="absolute inset-[0_-0.19px_0_0] rounded-[var(--bo-góc\/tròn,9999px)] shadow-[0px_4px_6px_-1px_#0000001a,0px_2px_4px_-2px_#0000001a]" node="1:6437" name="Add Task Primary Button:shadow" />
                  <LView className="relative shrink-0 size-[11.667px]" node="1:6438" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["e106616b0c53892b.svg"]} />
                  </LView>
                  <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6440" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6441">
                      <LText className="leading-[16px]" node="1:6441">Thêm nhiệm vụ</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView></LView>
      </LView></LView>;
}
function LearningFrame_1_6486() {
  return <LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start relative  w-full pb-[20px]" node="1:6486" name="13. Chi tiết môn học"><LView className=" backdrop-blur-[24px] content-stretch drop-shadow-[0px_1px_4px_#0000000a] flex flex-col items-start    relative w-full" node="1:6759" name="Header">
        <LView className="absolute bg-[var(--nền\/màn,#f9f9ff)] inset-0 opacity-80" node="52:6877" name="Nền" />
        <LView className="content-stretch flex gap-[8px] h-[64px] items-center px-[16px] relative shrink-0 w-full" node="1:6760" name="Container">
          <LView className="content-stretch flex flex-[1_0_0] gap-[4px] items-center min-w-px relative" node="1:6761" name="Container">
            <LView className="content-stretch flex h-[44px] items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-[40.88px]" node="1:6762" name="Button - Quay lại" action={true} label="">
              <LView className="h-[18.333px] relative shrink-0 w-[10.794px]" node="1:6763" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["7ba4bf8950970c34.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col items-start overflow-clip pr-[10.18px] relative shrink-0" node="1:6765" name="Heading 1">
              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[18px] text-[color:var(--chữ\/chính,#111c2d)] text-ellipsis tracking-[-0.18px] whitespace-nowrap" node="1:6766">
                <LText className="leading-[24px]" node="1:6766">Chi tiết môn học</LText>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex gap-[4px] items-center relative shrink-0" node="1:6767" name="Container">
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:6768" name="Button - Đánh dấu bài học" action={true} label="">
              <LView className="h-[16.5px] relative shrink-0 w-[12.833px]" node="1:6769" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["8c15ee96020630ab.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:6771" name="Button - Chia sẻ tài liệu" action={true} label="">
              <LView className="h-[18.333px] relative shrink-0 w-[16.5px]" node="1:6772" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["19c1e84b768c8ca9.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:6774" name="Button - Tùy chọn khác" action={true} label="">
              <LView className="h-[14.667px] relative shrink-0 w-[3.667px]" node="1:6775" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["a0202b3705042d3c.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col h-[32px] items-start pl-[6px] relative shrink-0 w-[38px]" node="1:6777" name="Margin">
              <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[32px]" node="1:6778" name="Background">
                <LView className="relative shrink-0 size-[12px]" node="1:6779" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2bb1ac0568df24a4.svg"]} />
                </LView>
              </LView>
            </LView>
          </LView>
        </LView>
      </LView><LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start pb-[32px]  relative shrink-0 w-full" node="1:6487" name="Main">
        <LView className="content-stretch flex flex-col gap-[16px] items-start max-w-[640px] px-[16px] relative shrink-0 w-full" node="1:6488" name="Content Canvas Container">
          <LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex flex-col gap-[12px] items-start overflow-clip p-[16px] relative rounded-[var(--bo-góc\/16,16px)] shadow-[0px_1px_2px_0px_#0000000d] shrink-0 w-full" node="1:6489" name="Section - 1. Hero Course Identity & Overview Card">
            <LView className="absolute right-[-48px] rounded-[var(--bo-góc\/tròn,9999px)] size-[144px] top-[-48px]" node="1:6490" style={{
            backgroundImage: "linear-gradient(135deg, rgba(182, 196, 255, 0.4) 0%, rgba(222, 232, 255, 0.2) 50%, rgba(222, 232, 255, 0) 100%)"
          }} name="Decorative Gradient Glow in corner" />
            <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6491" name="Header row: Subject Tag & Semester">
              <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:6492" name="Container">
                <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex flex-col items-start pl-[8px] pr-[10.73px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6493" name="Background">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.12px] whitespace-nowrap" node="1:6494">
                    <LText className="leading-[16px] mb-0" node="1:6494">IT008 • CS-</LText>
                    <LText className="leading-[16px]" node="1:6494">01</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start pl-[8px] pr-[17.32px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6495" name="Overlay">
                  <LView className="absolute bg-[var(--hoàn-thành\/mặc-định,#00675e)] inset-[0_0.73px_0_0] opacity-10 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6888" name="Nền" />
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.12px] whitespace-nowrap" node="1:6496">
                    <LText className="leading-[16px] mb-0" node="1:6496">4 Tín chỉ (3 LT + 1</LText>
                    <LText className="leading-[16px]" node="1:6496">TH)</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start pr-[19.78px] relative shrink-0" node="1:6497" name="Container">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] w-[72px]" node="1:6498">
                  <LText className="leading-[14px]" node="1:6498">HK1 • 2024–2025</LText>
                </LView>
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" node="1:6499" name="Subject Title & Lecturer">
              <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:6500" name="Heading 2">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[22px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[-0.55px] w-full" node="1:6501">
                  <LText className="leading-[28px]" node="1:6501">Lập trình Thiết bị Di động</LText>
                </LView>
              </LView>
              <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:6502" name="Container">
                <LView className="h-[12.75px] relative shrink-0 w-[15.583px]" node="1:6503" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["fc13d668cb9deda8.svg"]} />
                </LView>
                <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" node="1:6505" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:6506">
                    <LText className="leading-[18px]" node="1:6506">TS. Nguyễn Nhật Hải • Khoa Kỹ thuật Phần mềm</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
            <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex flex-col gap-[6px] items-start p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6507" name="Course Progress Micro-Module">
              <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6508" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6509" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] whitespace-nowrap" node="1:6510">
                    <LText className="leading-[16px]" node="1:6510">Tiến độ học phần</LText>
                  </LView>
                </LView>
                <LView className="[word-break:break-word] content-stretch flex items-end leading-[0] not-italic relative shrink-0 tracking-[0.12px] whitespace-nowrap" node="1:6511" name="Paragraph">
                  <LView className="flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center mr-[-0.01px] relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)]" node="1:6512">
                    <LText className="leading-[16px]" node="1:6512">{`65% `}</LText>
                  </LView>
                  <LView className="flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)]" node="1:6513">
                    <LText className="leading-[18px]" node="1:6513">(Tuần 10/15)</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] h-[8px] overflow-clip relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-full" node="1:6514" name="Background">
                <LView className="absolute bg-[var(--chính\/mặc-định,#004cdc)] inset-[0_35%_0_0] rounded-[var(--bo-góc\/tròn,9999px)]" node="1:6515" name="Background" />
              </LView>
              <LView className="content-stretch flex items-center justify-between pt-[2px] relative shrink-0 w-full" node="1:6516" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6517" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:6518">
                    <LText className="leading-[14px]" node="1:6518">Khởi đầu kỳ</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6519" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:6520">
                    <LText className="leading-[14px]" node="1:6520">Thi kết thúc học phần (Tuần 16)</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
            <LView className="h-[32px] overflow-auto relative shrink-0 w-full" node="1:6521" name="Horizontal Scroll">
              <LView className="-translate-y-1/2 absolute content-stretch flex gap-[6px] items-center left-0 px-[12px] py-[6px] rounded-[var(--bo-góc\/tròn,9999px)] top-[calc(50%+2px)]" node="1:6522" name="Button" action={true} label="Đề cương">
                <LView className="absolute bg-[var(--nền\/chọn,#dce1ff)] inset-0 opacity-60 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6887" name="Nền" />
                <LView className="h-[10.667px] relative shrink-0 w-[14.667px]" node="1:6523" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["aecd111f1be3eb32.svg"]} />
                </LView>
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6525">
                  <LText className="leading-[16px]" node="1:6525">Đề cương</LText>
                </LView>
              </LView>
              <LView className="-translate-y-1/2 absolute content-stretch flex gap-[6px] items-center left-[110.09px] px-[12px] py-[6px] rounded-[var(--bo-góc\/tròn,9999px)] top-[calc(50%+2px)]" node="1:6526" name="Button" action={true} label="Nhóm Zalo lớp">
                <LView className="absolute bg-[var(--nền\/chọn,#dce1ff)] inset-[0_0.22px_0_0] opacity-60 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6886" name="Nền" />
                <LView className="relative shrink-0 size-[13.333px]" node="1:6527" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["ed1c1e8d8a71d2d2.svg"]} />
                </LView>
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6529">
                  <LText className="leading-[16px]" node="1:6529">Nhóm Zalo lớp</LText>
                </LView>
              </LView>
              <LView className="-translate-y-1/2 absolute content-stretch flex gap-[6px] items-center left-[249.88px] px-[12px] py-[6px] rounded-[var(--bo-góc\/tròn,9999px)] top-[calc(50%+2px)]" node="1:6530" name="Button" action={true} label="Meet online">
                <LView className="absolute bg-[var(--nền\/chọn,#dce1ff)] inset-[0_0.78px_0_0] opacity-60 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6885" name="Nền" />
                <LView className="h-[10.667px] relative shrink-0 w-[13.333px]" node="1:6531" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["c5caea273ba0fadd.svg"]} />
                </LView>
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6533">
                  <LText className="leading-[16px]" node="1:6533">Meet online</LText>
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="bg-gradient-to-r content-stretch flex flex-col from-[#f0f3ff] gap-[12px] items-start overflow-clip p-[16px] relative rounded-[var(--bo-góc\/16,16px)] shadow-[0px_1px_2px_0px_#0000000d] shrink-0 to-[#dce1ff40] via-1/2 via-white w-full" node="1:6534" name="Section - 2. AI Learning Assistant Copilot (UniBot Micro-insight)">
            <LView className="content-stretch flex gap-[12px] items-start relative shrink-0 w-full" node="1:6535" name="Container">
              <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/16,16px)] shrink-0 size-[48px]" node="1:6536" name="Cute UniBot 3D Avatar Concept Badge">
                <LView className="absolute left-0 rounded-[var(--bo-góc\/16,16px)] shadow-[0px_4px_6px_-1px_#004cdc33,0px_2px_4px_-2px_#004cdc33] size-[48px] top-0" node="1:6537" name="Cute UniBot 3D Avatar Concept Badge:shadow" />
                <LView className="h-[20.583px] relative shrink-0 w-[23.833px]" node="1:6538" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["5b7f391dd7c6c483.svg"]} />
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" node="1:6540" name="Container">
                <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:6541" name="Container">
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6542" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6543">
                      <LText className="leading-[22px]" node="1:6543">UniBot Copilot</LText>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--ai\/nền,#eaddff)] content-stretch flex flex-col items-start px-[6px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6544" name="Background">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] tracking-[0.22px] whitespace-nowrap" node="1:6545">
                      <LText className="leading-[14px]" node="1:6545">Phân tích học tập</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start pt-[3.19px] relative shrink-0 w-full" node="1:6546" name="Margin">
                  <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:6547" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[#434655] text-[13px] w-full" node="1:6548">
                      <LText className="leading-[21.13px] mb-0" node="1:6548">{`Dựa trên slide Chương 4 & 5, môn này`}</LText>
                      <LText className="mb-0" node="1:6548">
                        <LText className="leading-[21.13px]">{`chiếm `}</LText>
                        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[21.13px] not-italic text-[#004cdc]">30% tỷ trọng kiến thức</LText>
                        <LText className="leading-[21.13px]">{` đồ án tốt`}</LText>
                      </LText>
                      <LText className="leading-[21.13px] mb-0" node="1:6548">nghiệp Mobile của bạn. Cần lưu ý ôn luyện</LText>
                      <LText node="1:6548">
                        <LText className="leading-[21.13px]">{`sâu `}</LText>
                        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:Bold'] leading-[21.13px] not-italic text-[#111c2d]">{`BLoC Pattern & SQLite`}</LText>
                        <LText className="leading-[21.13px]">.</LText>
                      </LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
            <LView className="content-stretch flex items-center justify-between pt-[4px] relative shrink-0 w-full" node="1:6549" name="Container">
              <LView className="content-stretch flex gap-[4px] items-center relative shrink-0" node="1:6550" name="Container">
                <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[8px]" node="1:6551" name="Background" />
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6552" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:6553">
                    <LText className="leading-[14px]" node="1:6553">Đã đồng bộ 5 tài liệu mới nhất</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[6px] items-center px-[12px] py-[6px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6554" name="Button" action={true} label="Hỏi UniBot ngay">
                <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6555" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6556">
                    <LText className="leading-[16px]" node="1:6556">Hỏi UniBot ngay</LText>
                  </LView>
                </LView>
                <LView className="relative shrink-0 size-[14.667px]" node="1:6557" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["04ec787482beabc4.svg"]} />
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="h-[40px] overflow-auto relative shrink-0 w-full" node="1:6559" name="3. Segmented Tab Navigation Chips">
            <LView className="-translate-y-1/2 absolute bg-[var(--chính\/mặc-định,#004cdc)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[6px] items-center left-0 px-[12px] py-[8px] rounded-[var(--bo-góc\/tròn,9999px)] top-1/2" node="1:6560" name="Button" action={true} label="Tổng quan">
              <LView className="relative shrink-0 size-[12px]" node="1:6561" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["b10064a414e62560.svg"]} />
              </LView>
              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6563">
                <LText className="leading-[16px]" node="1:6563">Tổng quan</LText>
              </LView>
            </LView>
            <LView className="-translate-y-1/2 absolute bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[6px] items-center left-[116.53px] px-[12px] py-[8px] rounded-[var(--bo-góc\/tròn,9999px)] top-1/2" node="1:6564" name="Button" action={true} label="Tài liệu 14">
              <LView className="h-[10.667px] relative shrink-0 w-[14.333px]" node="1:6565" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["02790be4f8d48135.svg"]} />
              </LView>
              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6567">
                <LText className="leading-[16px]" node="1:6567">Tài liệu</LText>
              </LView>
              <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center pb-[2.5px] pt-[1.5px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[20px]" node="1:6568" name="Background">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6569">
                  <LText className="leading-[16px]" node="1:6569">14</LText>
                </LView>
              </LView>
            </LView>
            <LView className="-translate-y-1/2 absolute bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[6px] items-center left-[237.63px] px-[12px] py-[8px] rounded-[var(--bo-góc\/tròn,9999px)] top-1/2" node="1:6570" name="Button" action={true} label="Nhiệm vụ 3">
              <LView className="h-[13.333px] relative shrink-0 w-[12px]" node="1:6571" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["3d3730571fa97bbd.svg"]} />
              </LView>
              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6573">
                <LText className="leading-[16px]" node="1:6573">Nhiệm vụ</LText>
              </LView>
              <LView className="bg-[var(--lỗi\/nền,#ffdad6)] content-stretch flex items-center justify-center pb-[2.5px] pt-[1.5px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[20px]" node="1:6574" name="Background">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6575">
                  <LText className="leading-[16px]" node="1:6575">3</LText>
                </LView>
              </LView>
            </LView>
            <LView className="-translate-y-1/2 absolute bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[6px] items-center left-[371.23px] px-[12px] py-[8px] rounded-[var(--bo-góc\/tròn,9999px)] top-1/2" node="1:6576" name="Button" action={true} label="Điểm số">
              <LView className="relative shrink-0 size-[12px]" node="1:6577" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["e7b513010627b0e9.svg"]} />
              </LView>
              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6579">
                <LText className="leading-[16px]" node="1:6579">Điểm số</LText>
              </LView>
            </LView>
          </LView>
          <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col gap-[12px] items-start p-[16px] relative rounded-[var(--bo-góc\/16,16px)] shrink-0 w-full" node="1:6580" name="Section - 4. Next Upcoming Session Card">
            <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6581" name="Container">
              <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:6582" name="Container">
                <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[10px]" node="1:6583" name="Background" />
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6584" name="Heading 3">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6585">
                    <LText className="leading-[22px]" node="1:6585">Buổi học sắp tới</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start px-[6px] py-[2px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0" node="1:6586" name="Overlay">
                <LView className="absolute bg-[var(--hoàn-thành\/nền,#89f5e7)] inset-[0_-0.45px_0_0] opacity-30 rounded-[var(--bo-góc\/8,8px)]" node="52:6884" name="Nền" />
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.22px] whitespace-nowrap" node="1:6587">
                  <LText className="leading-[14px]" node="1:6587">Trong 2 ngày tới</LText>
                </LView>
              </LView>
            </LView>
            <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6588" name="Background">
              <LView className="content-stretch flex items-start relative shrink-0 w-full" node="1:6589" name="Container">
                <LView className="content-stretch flex flex-col gap-[2px] items-start relative shrink-0" node="1:6590" name="Container">
                  <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:6591" name="Container">
                    <LView className="relative shrink-0 size-[15px]" node="1:6592" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["1e6ddeb94962f106.svg"]} />
                    </LView>
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.12px] whitespace-nowrap" node="1:6594">
                      <LText className="leading-[16px]" node="1:6594">Thứ 5, 07:30–10:30</LText>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:6595" name="Heading 4">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6596">
                      <LText className="leading-[22px] mb-0" node="1:6596">{`Kiến trúc BLoC State Management &`}</LText>
                      <LText className="leading-[22px]" node="1:6596">REST API</LText>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex gap-[4px] items-center relative shrink-0 w-full" node="1:6597" name="Container">
                    <LView className="h-[13.333px] relative shrink-0 w-[10.667px]" node="1:6598" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["51c3953379c659f6.svg"]} />
                    </LView>
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:6600">
                      <LText className="leading-[18px]" node="1:6600">Phòng B1.02 • Giảng đường Trung tâm UIT</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex gap-[8px] items-center pt-[6px] relative shrink-0 w-full" node="1:6601" name="Container">
                <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-[1_0_0] gap-[6px] items-center justify-center min-w-px px-[12px] py-[10px] relative rounded-[var(--bo-góc\/12,12px)]" node="1:6602" name="Button" action={true} label="Điểm danh QR">
                  <LView className="relative shrink-0 size-[15px]" node="1:6603" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["e65e59c7f7a1d4e8.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6605">
                    <LText className="leading-[16px]" node="1:6605">Điểm danh QR</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex gap-[6px] items-center justify-center px-[12px] py-[10px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0" node="1:6606" name="Button" action={true} label="Slide buổi học">
                  <LView className="relative shrink-0 size-[13.5px]" node="1:6607" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["123bc9a668ac27e1.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6609">
                    <LText className="leading-[16px]" node="1:6609">Slide buổi học</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" node="1:6610" name="Section - 5. Learning Modules & Chapters Progress List">
            <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6611" name="Container">
              <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:6612" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6613" name="Heading 3">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6614">
                    <LText className="leading-[22px]" node="1:6614">Khung chương trình học</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6615" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:6616">
                    <LText className="leading-[14px]" node="1:6616">(5 Chương)</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex gap-[1.99px] items-center relative shrink-0" node="1:6617" name="Button" action={true} label="Xem chi tiết">
                <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6618" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6619">
                    <LText className="leading-[16px]" node="1:6619">Xem chi tiết</LText>
                  </LView>
                </LView>
                <LView className="h-[8px] relative shrink-0 w-[4.933px]" node="1:6620" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["361a3fe8ba1adc28.svg"]} />
                </LView>
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" node="1:6622" name="Container">
              <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[12px] items-start p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6623" name="Chapter 1 (Completed)" action={true} label="CHƯƠNG 1 Đã có tóm tắt AI Tổng quan & Môi trường Flutter SDK 3 Bài giảng • Hoàn thành 100%">
                <LView className="content-stretch flex flex-col h-[42px] items-start pt-[2px] relative shrink-0 w-[40px]" node="1:6624" name="Margin">
                  <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[40px]" node="1:6625" name="Overlay">
                    <LView className="absolute bg-[var(--hoàn-thành\/nền,#89f5e7)] inset-0 opacity-40 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6883" name="Nền" />
                    <LView className="relative shrink-0 size-[16.667px]" node="1:6626" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["b0f8fe10e6272624.svg"]} />
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" node="1:6628" name="Container">
                  <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6629" name="Container">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6630" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.55px] uppercase whitespace-nowrap" node="1:6631">
                        <LText className="leading-[14px]" node="1:6631">CHƯƠNG 1</LText>
                      </LView>
                    </LView>
                    <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex flex-col items-start px-[6px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6632" name="Background">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:6633">
                        <LText className="leading-[14px]" node="1:6633">Đã có tóm tắt AI</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:6634" name="Heading 5:margin">
                    <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6635" name="Heading 5">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] text-ellipsis w-full" node="1:6636">
                        <LText className="leading-[22px]" node="1:6636">{`Tổng quan & Môi trường Flutter SDK`}</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[4px] relative shrink-0 w-full" node="1:6637" name="Margin">
                    <LView className="content-stretch flex gap-[12px] items-center relative shrink-0 w-full" node="1:6638" name="Container">
                      <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6639" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:6640">
                          <LText className="leading-[18px]" node="1:6640">3 Bài giảng</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6641" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:6642">
                          <LText className="leading-[18px]" node="1:6642">•</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6643" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.12px] whitespace-nowrap" node="1:6644">
                          <LText className="leading-[16px]" node="1:6644">Hoàn thành 100%</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[12px] items-start p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6645" name="Chapter 2 (Completed with Flashcards)" action={true} label="CHƯƠNG 2 20 Flashcards Widget Tree & UI Composition 5 Bài giảng • Hoàn thành 100%">
                <LView className="content-stretch flex flex-col h-[42px] items-start pt-[2px] relative shrink-0 w-[40px]" node="1:6646" name="Margin">
                  <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[40px]" node="1:6647" name="Overlay">
                    <LView className="absolute bg-[var(--hoàn-thành\/nền,#89f5e7)] inset-0 opacity-40 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6882" name="Nền" />
                    <LView className="relative shrink-0 size-[16.667px]" node="1:6648" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["b0f8fe10e6272624.svg"]} />
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" node="1:6650" name="Container">
                  <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6651" name="Container">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6652" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.55px] uppercase whitespace-nowrap" node="1:6653">
                        <LText className="leading-[14px]" node="1:6653">CHƯƠNG 2</LText>
                      </LView>
                    </LView>
                    <LView className="bg-[var(--ai\/nền,#eaddff)] content-stretch flex flex-col items-start px-[6px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6654" name="Background">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] tracking-[0.22px] whitespace-nowrap" node="1:6655">
                        <LText className="leading-[14px]" node="1:6655">20 Flashcards</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:6656" name="Heading 5:margin">
                    <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6657" name="Heading 5">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] w-full" node="1:6658">
                        <LText className="leading-[22px]" node="1:6658">{`Widget Tree & UI Composition`}</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[4px] relative shrink-0 w-full" node="1:6659" name="Margin">
                    <LView className="content-stretch flex gap-[12px] items-center relative shrink-0 w-full" node="1:6660" name="Container">
                      <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6661" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:6662">
                          <LText className="leading-[18px]" node="1:6662">5 Bài giảng</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6663" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:6664">
                          <LText className="leading-[18px]" node="1:6664">•</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6665" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.12px] whitespace-nowrap" node="1:6666">
                          <LText className="leading-[16px]" node="1:6666">Hoàn thành 100%</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[12px] items-start p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6667" name="Chapter 3 (In-Progress High)" action={true} label="85% CHƯƠNG 3 Đang ôn tập State Management cơ bản đến Provider 4 Slide PDF • 1 Bài tập thực hành">
                <LView className="content-stretch flex flex-col h-[42px] items-start pt-[2px] relative shrink-0 w-[40px]" node="1:6668" name="Margin">
                  <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center pb-[12.5px] pt-[11.5px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[40px]" node="1:6669" name="Background">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6670">
                      <LText className="leading-[16px]" node="1:6670">85%</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" node="1:6671" name="Container">
                  <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6672" name="Container">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6673" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.55px] uppercase whitespace-nowrap" node="1:6674">
                        <LText className="leading-[14px]" node="1:6674">CHƯƠNG 3</LText>
                      </LView>
                    </LView>
                    <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex flex-col items-start px-[6px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6675" name="Background">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:6676">
                        <LText className="leading-[14px]" node="1:6676">Đang ôn tập</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:6677" name="Heading 5:margin">
                    <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6678" name="Heading 5">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] text-ellipsis w-full" node="1:6679">
                        <LText className="leading-[22px]" node="1:6679">State Management cơ bản đến Provider</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[4px] relative shrink-0 w-full" node="1:6680" name="Margin">
                    <LView className="content-stretch flex gap-[12px] items-center relative shrink-0 w-full" node="1:6681" name="Container">
                      <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6682" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:6683">
                          <LText className="leading-[18px]" node="1:6683">4 Slide PDF</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6684" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:6685">
                          <LText className="leading-[18px]" node="1:6685">•</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6686" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:6687">
                          <LText className="leading-[18px]" node="1:6687">1 Bài tập thực hành</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shadow-[0px_1px_2px_0px_#0000000d] shrink-0 w-full" node="1:6688" name="Chapter 4 (Currently Active Focus)" action={true} label="Chương 4 • Đang học Trọng tâm thi BLoC Pattern & Clean Architecture 4 slide bài giảng • 1 bài quiz luyện tập có sẵn Làm Quiz chương 4 Học tiếp">
                <LView className="content-stretch flex gap-[12px] items-start relative shrink-0 w-full" node="1:6689" name="Container">
                  <LView className="content-stretch flex flex-col h-[42px] items-start pt-[2px] relative shrink-0 w-[40px]" node="1:6690" name="Margin">
                    <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[40px]" node="1:6691" name="Background+Shadow">
                      <LView className="h-[11.667px] relative shrink-0 w-[9.167px]" node="1:6692" name="Container">
                        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["37359ec14f16eea4.svg"]} />
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" node="1:6694" name="Container">
                    <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6695" name="Container">
                      <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6696" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.55px] whitespace-nowrap" node="1:6697">
                          <LText className="leading-[14px]" node="1:6697">Chương 4 • Đang học</LText>
                        </LView>
                      </LView>
                      <LView className="bg-[var(--lỗi\/nền,#ffdad6)] content-stretch flex flex-col items-start px-[6px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6698" name="Background">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)] tracking-[0.22px] whitespace-nowrap" node="1:6699">
                          <LText className="leading-[14px]" node="1:6699">Trọng tâm thi</LText>
                        </LView>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:6700" name="Heading 5:margin">
                      <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:6701" name="Heading 5">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] w-full" node="1:6702">
                          <LText className="leading-[22px]" node="1:6702">{`BLoC Pattern & Clean Architecture`}</LText>
                        </LView>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:6703" name="Margin">
                      <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:6704" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="1:6705">
                          <LText className="leading-[18px]" node="1:6705">4 slide bài giảng • 1 bài quiz luyện tập có sẵn</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex gap-[6px] items-center pt-[4px] relative shrink-0 w-full" node="1:6706" name="Container">
                  <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex flex-[1_0_0] gap-[4px] items-center justify-center min-w-px p-[8px] relative rounded-[var(--bo-góc\/8,8px)]" node="1:6707" name="Button" action={true} label="Làm Quiz chương 4">
                    <LView className="relative shrink-0 size-[13.333px]" node="1:6708" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["d7fcfdacc6a2a5ff.svg"]} />
                    </LView>
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6710">
                      <LText className="leading-[16px]" node="1:6710">Làm Quiz chương 4</LText>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex gap-[4px] items-center justify-center px-[12px] py-[8px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0" node="1:6711" name="Button" action={true} label="Học tiếp">
                    <LView className="h-[10.667px] relative shrink-0 w-[14.667px]" node="1:6712" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["606576a44f56d05b.svg"]} />
                    </LView>
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.12px] whitespace-nowrap" node="1:6714">
                      <LText className="leading-[16px]" node="1:6714">Học tiếp</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[12px] items-start opacity-85 p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6715" name="Chapter 5 (Upcoming / Locked)" action={true} label="CHƯƠNG 5 Tuần 12 mở Kết nối REST API & Lưu trữ Local (Hive/SQLite) Chưa bắt đầu • Yêu cầu hoàn thành bài tập Chương 4">
                <LView className="absolute bg-[var(--nền\/thẻ,white)] inset-0 opacity-70 rounded-[var(--bo-góc\/12,12px)]" node="52:6881" name="Nền" />
                <LView className="content-stretch flex flex-col h-[42px] items-start pt-[2px] relative shrink-0 w-[40px]" node="1:6716" name="Margin">
                  <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[40px]" node="1:6717" name="Background">
                    <LView className="h-[17.5px] relative shrink-0 w-[13.333px]" node="1:6718" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["a5aeef372d1596ca.svg"]} />
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" node="1:6720" name="Container">
                  <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6721" name="Container">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6722" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.55px] uppercase whitespace-nowrap" node="1:6723">
                        <LText className="leading-[14px]" node="1:6723">CHƯƠNG 5</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6724" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/mờ,#686b7c)] tracking-[0.22px] whitespace-nowrap" node="1:6725">
                        <LText className="leading-[14px]" node="1:6725">Tuần 12 mở</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:6726" name="Heading 5:margin">
                    <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6727" name="Heading 5">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] text-ellipsis w-full" node="1:6728">
                        <LText className="leading-[22px]" node="1:6728">{`Kết nối REST API & Lưu trữ Local (Hive/SQLite)`}</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:6729" name="Margin">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:6730" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="1:6731">
                        <LText className="leading-[18px] mb-0" node="1:6731">Chưa bắt đầu • Yêu cầu hoàn thành bài tập</LText>
                        <LText className="leading-[18px]" node="1:6731">Chương 4</LText>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex flex-col items-start pt-[4px] relative shrink-0 w-full" node="1:6732" name="Section - 6. Sticky/Prominent AI Learning Boost Actions:margin">
            <LView className="content-stretch flex flex-col gap-[6px] items-start p-[12px] relative rounded-[var(--bo-góc\/16,16px)] shrink-0 w-full" node="1:6733" name="Section - 6. Sticky/Prominent AI Learning Boost Actions">
              <LView className="absolute bg-[var(--nền\/chọn,#dce1ff)] inset-0 opacity-40 rounded-[var(--bo-góc\/16,16px)]" node="52:6878" name="Nền" />
              <LView className="content-stretch flex flex-col items-start pb-[4px] relative shrink-0 w-full" node="1:6734" name="Margin">
                <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:6735" name="Container">
                  <LView className="h-[16.667px] relative shrink-0 w-[15.843px]" node="1:6736" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["863b6b3ae5bd138d.svg"]} />
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6738" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6739">
                      <LText className="leading-[22px]" node="1:6739">Tăng tốc tiếp thu cùng AI</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" node="1:6740" name="Container">
                <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[8px] items-center p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6741" name="Button" action={true} label="Tạo đề Quiz tự luyện 10 câu từ slide BLoC">
                  <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/12,12px)] shrink-0 size-[40px]" node="1:6742" name="Overlay">
                    <LView className="absolute bg-[var(--ai\/mặc-định,#712ae2)] inset-0 opacity-15 rounded-[var(--bo-góc\/12,12px)]" node="52:6880" name="Nền" />
                    <LView className="h-[16.667px] relative shrink-0 w-[13.333px]" node="1:6743" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["5d4064498449d271.svg"]} />
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" node="1:6745" name="Container">
                    <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6746" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] w-full" node="1:6747">
                        <LText className="leading-[16px]" node="1:6747">Tạo đề Quiz tự luyện</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6748" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="1:6749">
                        <LText className="leading-[18px]" node="1:6749">10 câu từ slide BLoC</LText>
                      </LView>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[8px] items-center p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6750" name="Button" action={true} label="Luyện câu hỏi khó Mô phỏng phản biện đồ án">
                  <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/12,12px)] shrink-0 size-[40px]" node="1:6751" name="Overlay">
                    <LView className="absolute bg-[var(--chính\/mặc-định,#004cdc)] inset-0 opacity-15 rounded-[var(--bo-góc\/12,12px)]" node="52:6879" name="Nền" />
                    <LView className="h-[15.792px] relative shrink-0 w-[18.333px]" node="1:6752" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["f8feeccedfbc71d4.svg"]} />
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" node="1:6754" name="Container">
                    <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6755" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] w-full" node="1:6756">
                        <LText className="leading-[16px]" node="1:6756">Luyện câu hỏi khó</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6757" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="1:6758">
                        <LText className="leading-[18px]" node="1:6758">Mô phỏng phản biện đồ án</LText>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
        </LView>
      </LView></LView>;
}
function LearningFrame_1_6781() {
  return <LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start relative  w-full pb-[20px]" node="1:6781" name="18. Ghi chú thông minh & Trích xuất AI"><LView className=" backdrop-blur-[24px] content-stretch drop-shadow-[0px_1px_4px_#0000000a] flex flex-col items-start    relative w-full" node="1:6996" name="Header">
        <LView className="absolute bg-[var(--nền\/màn,#f9f9ff)] inset-0 opacity-80" node="52:6904" name="Nền" />
        <LView className="content-stretch flex gap-[8px] h-[64px] items-center px-[16px] relative shrink-0 w-full" node="1:6997" name="Container">
          <LView className="content-stretch flex flex-[1_0_0] gap-[4px] items-center min-w-px relative" node="1:6998" name="Container">
            <LView className="content-stretch flex h-[44px] items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-[32.63px]" node="1:6999" name="Button - Quay lại" action={true} label="">
              <LView className="h-[18.333px] relative shrink-0 w-[10.794px]" node="1:7000" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["7ba4bf8950970c34.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col items-start overflow-clip pr-[2.47px] relative shrink-0" node="1:7002" name="Heading 1">
              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[18px] text-[color:var(--chữ\/chính,#111c2d)] text-ellipsis tracking-[-0.18px] whitespace-nowrap" node="1:7003">
                <LText className="leading-[24px]" node="1:7003">Ghi chú thông minh</LText>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex gap-[4px] items-center relative shrink-0" node="1:7004" name="Container">
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:7005" name="Button - Đánh dấu bài học" action={true} label="">
              <LView className="h-[16.5px] relative shrink-0 w-[12.833px]" node="1:7006" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["8c15ee96020630ab.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:7008" name="Button - Chia sẻ tài liệu" action={true} label="">
              <LView className="h-[18.333px] relative shrink-0 w-[16.5px]" node="1:7009" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["19c1e84b768c8ca9.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:7011" name="Button - Tùy chọn khác" action={true} label="">
              <LView className="h-[14.667px] relative shrink-0 w-[3.667px]" node="1:7012" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["a0202b3705042d3c.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col h-[32px] items-start pl-[6px] relative shrink-0 w-[38px]" node="1:7014" name="Margin">
              <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[32px]" node="1:7015" name="Background">
                <LView className="relative shrink-0 size-[12px]" node="1:7016" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2bb1ac0568df24a4.svg"]} />
                </LView>
              </LView>
            </LView>
          </LView>
        </LView>
      </LView><LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start  relative shrink-0 w-full" node="1:6782" name="Main">
        <LView className="content-stretch flex flex-col items-start pb-[16px] relative shrink-0 w-full" node="1:6783" name="Container">
          <LView className="content-stretch flex flex-col gap-[6px] items-start pb-[6px] pt-[12px] px-[16px] relative shrink-0 w-full" node="1:6784" name="Top Ambient Banner / Subject Context">
            <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6785" name="Container">
              <LView className="content-center flex flex-wrap gap-[6px] items-center relative shrink-0" node="1:6786" name="Container">
                <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex gap-[4px] items-center px-[10px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6787" name="Background">
                  <LView className="h-[10.5px] relative shrink-0 w-[12.833px]" node="1:6788" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["6ed4cb4a767295a4.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:6790">
                    <LText className="leading-[14px]" node="1:6790">Môn: Lập trình di động</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex gap-[3.99px] items-center relative shrink-0" node="1:6791" name="Container">
                  <LView className="relative shrink-0 size-[10.833px]" node="1:6792" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["257dc1a4461f1c8c.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:6794">
                    <LText className="leading-[14px]" node="1:6794">Cập nhật: 15 phút trước</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[32px]" node="1:6795" name="Button" action={true} label="">
                <LView className="relative shrink-0 size-[16.5px]" node="1:6796" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["b886dd575c8afd49.svg"]} />
                </LView>
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:6798" name="Heading 2 - Note Title">
              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[22px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[-0.55px] w-full" node="1:6799">
                <LText className="leading-[28px] mb-0" node="1:6799">Ghi chú kiến trúc Clean</LText>
                <LText className="leading-[28px]" node="1:6799">{`Architecture & BLoC`}</LText>
              </LView>
            </LView>
            <LText className=" overflow-auto relative shrink-0 w-full leading-[21px]" node="1:6800" name="Tags Row"><LText className="  bg-[var(--nền\/chọn,#dce1ff)] content-stretch     px-[8px] py-[2px] rounded-[var(--bo-góc\/tròn,9999px)]  [word-break:break-word]   font-['Be_Vietnam_Pro:SemiBold']  leading-[0] not-italic  shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap leading-[14px]" node="1:6800">#Flutter </LText><LText className="  bg-[var(--nền\/chọn,#dce1ff)] content-stretch     px-[8px] py-[2px] rounded-[var(--bo-góc\/tròn,9999px)]  [word-break:break-word]   font-['Be_Vietnam_Pro:SemiBold']  leading-[0] not-italic  shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap leading-[14px]" node="1:6800">#CleanArch </LText><LText className="  bg-[var(--nền\/chọn,#dce1ff)] content-stretch     px-[8px] py-[2px] rounded-[var(--bo-góc\/tròn,9999px)]  [word-break:break-word]   font-['Be_Vietnam_Pro:SemiBold']  leading-[0] not-italic  shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap leading-[14px]" node="1:6800">#StateManagement </LText><LText className="  bg-[var(--lỗi\/nền,#ffdad6)] content-stretch     px-[8px] py-[2px] rounded-[var(--bo-góc\/tròn,9999px)]  [word-break:break-word]   font-['Be_Vietnam_Pro:SemiBold']  leading-[0] not-italic  shrink-0 text-[11px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)] tracking-[0.22px] whitespace-nowrap leading-[14px]" node="1:6800">#ĐềThiCuốiKỳ </LText></LText>
          </LView>
          <LView className="content-stretch flex flex-col items-start pt-[12px] px-[16px] relative shrink-0 w-full" node="1:6809" name="AI Synthesis & Smart Highlights Box:margin">
            <LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[16px] relative rounded-[var(--bo-góc\/12,12px)] shadow-[0px_1px_2px_0px_#0000000d] shrink-0 w-full" node="1:6810" name="AI Synthesis & Smart Highlights Box">
              <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6811" name="Container">
                <LView className="content-stretch flex gap-[8px] items-center relative shrink-0" node="1:6812" name="Container">
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex h-[28px] items-center justify-center relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-[24.39px]" node="1:6813" name="Background+Shadow">
                    <LView className="h-[12.667px] relative shrink-0 w-[14.667px]" node="1:6814" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["bc98f493521ddf99.svg"]} />
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6816" name="Container">
                    <LView className="content-stretch flex gap-[11.17px] items-center relative shrink-0" node="1:6817" name="Heading 3">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6818">
                        <LText className="leading-[22px] mb-0" node="1:6818">UniBot AI Trích xuất thông</LText>
                        <LText className="leading-[22px]" node="1:6818">minh</LText>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6819" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['FreeSans:Semi_Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[color:var(--ai\/mặc-định,#712ae2)] whitespace-nowrap" node="1:6820">
                          <LText className="leading-[22px]" node="1:6820">✨</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex flex-col items-start pl-[8px] pr-[25.84px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6821" name="Background">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.22px] whitespace-nowrap" node="1:6822">
                    <LText className="leading-[14px] mb-0" node="1:6822">Sẵn</LText>
                    <LText className="leading-[14px]" node="1:6822">sàng</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:6823" name="Container">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="1:6824">
                  <LText className="leading-[18px]" node="1:6824">Tóm tắt 3 ý cốt lõi từ ghi chú bài giảng hôm nay:</LText>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col gap-[8px] items-start pb-[4px] relative shrink-0 w-full" node="1:6825" name="3 Key Bullet Points">
                <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex gap-[10px] items-start p-[10px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-full" node="1:6826" name="Background">
                  <LView className="content-stretch flex flex-col h-[22px] items-start pt-[2px] relative shrink-0 w-[20px]" node="1:6827" name="Margin">
                    <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[20px]" node="1:6828" name="Background">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6829">
                        <LText className="leading-[14px]" node="1:6829">1</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="flex flex-col flex-[1_0_0] min-w-0 relative" node="1:6830" name="Container">
                    <LView className=" [word-break:break-word]  flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap relative" node="1:6831">
                      <LText className="mb-0" node="1:6831">
                        <LText className="leading-[17.88px]">Tách biệt 3 tầng:</LText>
                        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:Regular'] leading-[17.88px] not-italic">{` Presentation (UI/BLoC),`}</LText>
                      </LText>
                      <LText className="font-['Be_Vietnam_Pro:Regular'] leading-[17.88px] mb-0" node="1:6831">Domain (UseCases/Entities), và Data</LText>
                      <LText className="font-['Be_Vietnam_Pro:Regular'] leading-[17.88px]" node="1:6831">(Models/DataSources).</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex gap-[10px] items-start p-[10px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-full" node="1:6832" name="Background">
                  <LView className="content-stretch flex flex-col h-[22px] items-start pt-[2px] relative shrink-0 w-[20px]" node="1:6833" name="Margin">
                    <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[20px]" node="1:6834" name="Background">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6835">
                        <LText className="leading-[14px]" node="1:6835">2</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="flex flex-col flex-[1_0_0] min-w-0 relative" node="1:6836" name="Container">
                    <LView className=" [word-break:break-word]  flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap relative" node="1:6837">
                      <LText className="mb-0" node="1:6837">
                        <LText className="leading-[17.88px]">Domain Layer thuần khiết:</LText>
                        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:Regular'] leading-[17.88px] not-italic">{` Viết bằng pure`}</LText>
                      </LText>
                      <LText className="font-['Be_Vietnam_Pro:Regular'] leading-[17.88px] mb-0" node="1:6837">Dart, tuyệt đối không phụ thuộc vào Flutter</LText>
                      <LText className="font-['Be_Vietnam_Pro:Regular'] leading-[17.88px]" node="1:6837">framework hay external SDKs.</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex gap-[10px] items-start p-[10px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-full" node="1:6838" name="Background">
                  <LView className="content-stretch flex flex-col h-[22px] items-start pt-[2px] relative shrink-0 w-[20px]" node="1:6839" name="Margin">
                    <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[20px]" node="1:6840" name="Background">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6841">
                        <LText className="leading-[14px]" node="1:6841">3</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="flex flex-col flex-[1_0_0] min-w-0 relative" node="1:6842" name="Container">
                    <LView className=" [word-break:break-word]  flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap relative" node="1:6843">
                      <LText className="mb-0" node="1:6843">
                        <LText className="leading-[17.88px]">Repository Pattern:</LText>
                        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:Regular'] leading-[17.88px] not-italic">{` Đóng vai trò cầu nối,`}</LText>
                      </LText>
                      <LText className="font-['Be_Vietnam_Pro:Regular'] leading-[17.88px] mb-0" node="1:6843">định nghĩa interface tại Domain và</LText>
                      <LText className="font-['Be_Vietnam_Pro:Regular'] leading-[17.88px]" node="1:6843">implement tại Data layer.</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex items-center justify-between pb-[8px] pt-[6px] px-[8px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-full flex-wrap" node="1:6844" name="Auto Generated Flashcard & Quiz Banner">
                <LView className="absolute bg-[var(--ai\/nền,#eaddff)] inset-0 opacity-50 rounded-[var(--bo-góc\/8,8px)]" node="52:6907" name="Nền" />
                <LView className="content-stretch flex gap-[8px] items-center relative shrink-0" node="1:6845" name="Container">
                  <LView className="h-[16.667px] relative shrink-0 w-[15.843px]" node="1:6846" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["83a16d45e8e1deb1.svg"]} />
                  </LView>
                  <LView className="content-stretch flex flex-col items-start overflow-clip pr-[4.59px] relative shrink-0" node="1:6848" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[11px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] text-ellipsis tracking-[0.22px] whitespace-nowrap" node="1:6849">
                      <LText className="leading-[14px]" node="1:6849">{`Đã tự động tạo 4 Flashcards & 1 câu Quiz ôn tập`}</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--ai\/mặc-định,#712ae2)] content-stretch flex flex-col items-center justify-center px-[10px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6850" name="Button" action={true} label="Luyện ngay">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6851">
                    <LText className="leading-[14px]" node="1:6851">Luyện ngay</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="absolute right-[-40px] rounded-[var(--bo-góc\/tròn,9999px)] size-[144px] top-[-40px]" node="1:6852" style={{
              backgroundImage: "linear-gradient(135deg, rgba(182, 196, 255, 0.4) 0%, rgba(216, 227, 251, 0.2) 50%, rgba(216, 227, 251, 0) 100%)"
            }} name="Decorative faint gradient aura" />
            </LView>
          </LView>
          <LView className="content-stretch flex flex-col items-start pt-[16px] px-[16px] relative shrink-0 w-full" node="1:6853" name="Note Content Body:margin">
            <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col gap-[12px] items-start p-[16px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6854" name="Note Content Body">
              <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6855" name="Section Heading">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6856" name="Heading 4">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6857">
                    <LText className="leading-[22px]" node="1:6857">1. Luồng dữ liệu trong BLoC</LText>
                  </LView>
                </LView>
                <LView className="h-[12px] relative shrink-0 w-[7.5px]" node="1:6858" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["22a5c954e10cf007.svg"]} />
                </LView>
              </LView>
              <LText className=" relative shrink-0 w-full leading-[21px]" node="1:6860" name="Container"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[22.75px] mb-0" node="1:6860">BLoC (Business Logic Component) tách biệt UI </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[22.75px] mb-0" node="1:6860">logic thông qua Stream và Sink. UI phát sinh </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[22.75px]" node="1:6860">{`các `} </LText><LText className=" bg-[var(--nền\/phụ-2,#e7eeff)]   rounded-[var(--bo-góc\/8,8px)]    [word-break:break-word]    font-['Roboto_Mono:Regular'] font-normal  leading-[0]  text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)]  whitespace-nowrap leading-[19.5px]" node="1:6860">Event </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[22.75px]" node="1:6860">, BLoC xử lý nghiệp vụ bất đồng bộ </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[22.75px]" node="1:6860">{`và trả về một luồng `} </LText><LText className=" bg-[var(--nền\/phụ-2,#e7eeff)]   rounded-[var(--bo-góc\/8,8px)]    [word-break:break-word]    font-['Roboto_Mono:Regular'] font-normal  leading-[0]  text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)]  whitespace-nowrap leading-[19.5px]" node="1:6860">State </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[22.75px]" node="1:6860">{` mới.`} </LText></LText>
              <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[12px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-full" node="1:6869" name="Code Block Preview">
                <LView className="content-stretch flex items-center justify-between pb-[8px] relative shrink-0 w-full" node="1:6870" name="Container">
                  <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:6871" name="Container">
                    <LView className="bg-[var(--lỗi\/mặc-định,#ba1a1a)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[10px]" node="1:6872" name="Background" />
                    <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[10px]" node="1:6873" name="Background" />
                    <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[10px]" node="1:6874" name="Background" />
                    <LView className="content-stretch flex flex-col items-start pl-[4px] relative shrink-0" node="1:6875" name="Margin">
                      <LView className="[word-break:break-word] flex flex-col font-['Roboto_Mono:Bold'] font-bold justify-center leading-[0] relative shrink-0 text-[11px] text-[color:var(--chữ\/mờ,#686b7c)] tracking-[0.22px] whitespace-nowrap" node="1:6876">
                        <LText className="leading-[14px]" node="1:6876">counter_bloc.dart</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex gap-[3.99px] items-center relative shrink-0" node="1:6877" name="Button" action={true} label="Sao chép">
                    <LView className="h-[11.667px] relative shrink-0 w-[9.917px]" node="1:6878" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["0fc05c94d64ea8b1.svg"]} />
                    </LView>
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/mờ,#686b7c)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6880">
                      <LText className="leading-[14px]" node="1:6880">Sao chép</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start overflow-auto relative shrink-0 w-full" node="1:6881" name="Pre">
                  <LView className="[word-break:break-word] flex flex-col font-['Roboto_Mono:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#b6c4ff] text-[12px] whitespace-nowrap" node="1:6882">
                    <LText className="mb-0 whitespace-pre" node="1:6882">
                      <LText className="leading-[20px]">class</LText>
                      <LText className="[word-break:break-word] font-['Roboto_Mono:Regular'] font-normal leading-[20px] text-[#ecf1ff]">{` CounterBloc `}</LText>
                      <LText className="leading-[20px]">extends</LText>
                      <LText className="[word-break:break-word] font-['Roboto_Mono:Regular'] font-normal leading-[20px] text-[#ecf1ff]">{` Bloc<CounterEvent, int> {`}</LText>
                    </LText>
                    <LText className="mb-0 whitespace-pre" node="1:6882">
                      <LText className="leading-[20px] text-[#ecf1ff]">{`  CounterBloc() : `}</LText>
                      <LText className="leading-[20px] text-[#6bd8cb]">super</LText>
                      <LText className="leading-[20px] text-[#ecf1ff]">{`(0) {`}</LText>
                    </LText>
                    <LText className="leading-[20px] mb-0 text-[#ecf1ff] whitespace-pre" node="1:6882">{`    on<IncrementEvent>((event, emit) {`}</LText>
                    <LText className="mb-0 whitespace-pre" node="1:6882">
                      <LText className="leading-[20px] text-[#ecf1ff]">{`      emit(state + 1); `}</LText>
                      <LText className="leading-[20px] text-[#737687]">{`// Phát sinh state mới`}</LText>
                    </LText>
                    <LText className="leading-[20px] mb-0 text-[#ecf1ff] whitespace-pre" node="1:6882">{`    });`}</LText>
                    <LText className="leading-[20px] mb-0 text-[#ecf1ff] whitespace-pre" node="1:6882">{`  }`}</LText>
                    <LText className="leading-[20px] text-[#ecf1ff] whitespace-pre" node="1:6882">{`}`}</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex gap-[12px] items-start p-[12px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-full" node="1:6883" name="Lecturer Highlight Box">
                <LView className="absolute bg-[var(--lỗi\/nền,#ffdad6)] inset-0 opacity-60 rounded-[var(--bo-góc\/8,8px)]" node="52:6906" name="Nền" />
                <LView className="h-[16.667px] relative shrink-0 w-[18.333px]" node="1:6884" name="Margin">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["39aeef2ed9d654c0.svg"]} />
                </LView>
                <LView className="content-stretch flex flex-col gap-[2px] items-start relative  flex-[1_0_0] min-w-0" node="1:6886" name="Container">
                  <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:6887" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--lỗi\/mặc-định,#ba1a1a)] tracking-[0.12px] whitespace-nowrap" node="1:6888">
                      <LText className="leading-[16px]" node="1:6888">Lưu ý từ Thầy Hải:</LText>
                    </LView>
                  </LView>
                  <LText className=" relative shrink-0 w-full leading-[21px]" node="1:6889" name="Container"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)]  whitespace-nowrap leading-[17.88px] mb-0" node="1:6889">“Câu hỏi phân tích sự khác nhau giữa </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)]  whitespace-nowrap leading-[17.88px] mb-0" node="1:6889">Cubit vs BLoC và chu kỳ vòng đời State </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)]  whitespace-nowrap leading-[17.88px] mb-0" node="1:6889">luôn chiếm 2 điểm trong đề thi cuối kỳ! </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)]  whitespace-nowrap leading-[17.88px]" node="1:6889">{`Cần chú ý kỹ hàm `} </LText><LText className=" bg-[var(--nền\/thẻ,white)]   rounded-[var(--bo-góc\/8,8px)]    [word-break:break-word]    font-['Roboto_Mono:Regular'] font-normal  leading-[0]  text-[11px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)]  whitespace-nowrap leading-[15.13px]" node="1:6889">close() </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)]  whitespace-nowrap leading-[17.88px]" node="1:6889">{` để tránh`} </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)]  whitespace-nowrap leading-[17.88px]" node="1:6889">memory leak.” </LText></LText>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col gap-[8px] items-start pt-[6px] relative shrink-0 w-full" node="1:6895" name="Student Checklist for This Topic">
                <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:6896" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] w-full" node="1:6897">
                    <LText className="leading-[16px]" node="1:6897">Mục tiêu tự kiểm tra:</LText>
                  </LView>
                </LView>
                <LView className="h-[36px] relative shrink-0 w-full" node="1:6898" name="Label">
                  <LView className="-translate-y-1/2 absolute bg-[var(--chính\/mặc-định,#004cdc)] left-0 rounded-[var(--bo-góc\/8,8px)] size-[13.38px] top-[calc(50%-1.31px)]" node="1:6899" name="Input" action={true} label="" />
                  <LView className="-translate-y-1/2 absolute content-stretch flex flex-col items-start left-[23.38px] pr-[34.9px] top-1/2" node="1:6900" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6901">
                      <LText className="leading-[18px] mb-0" node="1:6901">Vẽ được sơ đồ tương tác giữa View, Event,</LText>
                      <LText className="leading-[18px]" node="1:6901">BLoC và State</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex gap-[10px] items-center relative shrink-0 w-full" node="1:6902" name="Label">
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 size-[16px]" node="1:6903" name="Input" action={true} label="" />
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:6904" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6905">
                      <LText className="leading-[18px]" node="1:6905">Phân biệt StreamController và BehaviorSubject</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="h-[36px] relative shrink-0 w-full" node="1:6906" name="Label">
                  <LView className="-translate-y-1/2 absolute bg-[var(--nền\/thẻ,white)] border border-[var(--viền\/điều-khiển,#737687)] border-solid left-0 rounded-[var(--bo-góc\/8,8px)] size-[14.17px] top-[calc(50%-0.91px)]" node="1:6907" name="Input" action={true} label="" />
                  <LView className="-translate-y-1/2 absolute content-stretch flex flex-col items-start left-[24.17px] pr-[26.45px] top-1/2" node="1:6908" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6909">
                      <LText className="leading-[18px] mb-0" node="1:6909">Viết Unit Test cho CounterBloc với package</LText>
                      <LText className="leading-[18px]" node="1:6909">bloc_test</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex flex-col items-start pt-[16px] relative shrink-0 w-full" node="1:6910" name="Multimedia & Voice Note Attachment Section:margin">
            <LView className="content-stretch flex flex-col gap-[12px] items-start px-[16px] relative shrink-0 w-full" node="1:6911" name="Multimedia & Voice Note Attachment Section">
              <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6912" name="Container">
                <LView className="content-stretch flex gap-[8px] items-center pr-[34.03px] relative shrink-0" node="1:6913" name="Heading 4">
                  <LView className="h-[15.833px] relative shrink-0 w-[11.667px]" node="1:6914" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["597713550519ddf2.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:6916">
                    <LText className="leading-[22px] mb-0" node="1:6916">Tài liệu đa phương tiện gắn</LText>
                    <LText className="leading-[22px]" node="1:6916">kèm</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start pr-[25.2px] relative shrink-0" node="1:6917" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:6918">
                    <LText className="leading-[14px]" node="1:6918">1 tệp đính kèm</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[12px] items-center p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:6962" name="Slide OCR Attachment Card">
                <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-col items-start justify-center overflow-clip relative rounded-[var(--bo-góc\/8,8px)] shrink-0 size-[80px]" node="1:6963" name="Background">
                  <LView className="flex-[1_0_0] min-h-px relative w-full" node="1:6964" name="AB6AXuBBQPdV1J0YzPcC9xWWRagiZ70WH5OkjhOebX0LJH0i4ASgLvqKw5c_Oishuk_TOMAH6wMKQgDhA1SLIBwb6gbt9wPyA2AMys0am5E1ZCt2hT4oVAZRVExCDoHLjUzHqQmruSLZKNHJ8XUgNZZVuhHLb_KQq7ggmaKQu6ReZjm94Tovt2HYOqQ-08c1XQ2x-_twbkpEwOtYULl7r9cYVdyWs375B326fTCkUHS2Zw">
                    <LView className="absolute inset-0 overflow-hidden pointer-events-none">
                      <LImage alt="" className="absolute h-full left-[-41.76%] max-w-none top-0 w-[183.51%]" src={learningMoreAssets["e39f3b30dbe21718.png"]} />
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px pb-[3px] relative" node="1:6967" name="Container">
                  <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:6968" name="Container">
                    <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" node="1:6969" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] whitespace-nowrap" node="1:6970">
                        <LText className="leading-[16px]" node="1:6970">Slide_Trang_24.png</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex gap-[2px] items-center relative shrink-0" node="1:6971" name="Container">
                      <LView className="relative shrink-0 size-[10.833px]" node="1:6972" name="Container">
                        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["b85fab90f7a3c863.svg"]} />
                      </LView>
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] whitespace-nowrap" node="1:6974">
                        <LText className="leading-[16.5px]" node="1:6974">Đã trích xuất</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:6975" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="1:6976">
                      <LText className="leading-[18px] mb-0" node="1:6976">“Clean Architecture: Entities là hạt</LText>
                      <LText className="leading-[18px]" node="1:6976">nhân quan trọng nhất, độc lập hoàn…</LText>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex gap-[4px] items-center pt-[3px] relative shrink-0" node="1:6977" name="Button" action={true} label="Xem 12 dòng văn bản đã trích xuất">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6978">
                      <LText className="leading-[14px]" node="1:6978">Xem 12 dòng văn bản đã trích xuất</LText>
                    </LView>
                    <LView className="relative shrink-0 size-[9.333px]" node="1:6979" name="Icon">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["ed8436930f3c5071.svg"]} />
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
        </LView>
      </LView><LView className=" backdrop-blur-[24px]  content-stretch drop-shadow-[0px_-4px_10px_#0000000a] flex flex-col items-start  pb-[28px] pt-[12px] px-[16px]  relative w-full mt-[16px]" node="1:6980" name="Bottom Floating Interactive Action Dock">
        <LView className="absolute bg-[var(--nền\/thẻ,white)] inset-0 opacity-90" node="52:6905" name="Nền" />
        <LView className="max-w-[448px] relative shrink-0 w-full" node="1:6981" name="Container">
          <LView className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[8px] items-center max-w-[inherit] relative size-full">
            <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex gap-[6px] h-[48px] items-center justify-center px-[14px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:6982" name="Quick Export Button" action={true} label="Xuất PDF">
              <LView className="h-[15.75px] relative shrink-0 w-[12px]" node="1:6983" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["191ea2719af917ee.svg"]} />
              </LView>
              <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6985" name="Container">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.22px] whitespace-nowrap" node="1:6986">
                  <LText className="leading-[14px]" node="1:6986">Xuất PDF</LText>
                </LView>
              </LView>
            </LView>
            <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex flex-[1_0_0] gap-[8px] h-[48px] items-center justify-center min-w-px relative rounded-[var(--bo-góc\/tròn,9999px)]" node="1:6987" name="Primary Copilot Prompt Button" action={true} label="Hỏi UniBot về bài này">
              <LView className="-translate-y-1/2 absolute h-[48px] left-0 right-[0.19px] rounded-[var(--bo-góc\/tròn,9999px)] shadow-[0px_4px_6px_-1px_#0000001a,0px_2px_4px_-2px_#0000001a] top-1/2" node="1:6988" name="Primary Copilot Prompt Button:shadow" />
              <LView className="h-[15.833px] relative shrink-0 w-[18.333px]" node="1:6989" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["f454f0b0856f54ef.svg"]} />
              </LView>
              <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:6991" name="Container">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center whitespace-nowrap" node="1:6992">
                  <LText className="leading-[18px]" node="1:6992">Hỏi UniBot về bài này</LText>
                </LView>
              </LView>
            </LView>
            <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[48px]" node="1:6993" name="Button - Chia sẻ nhóm" action={true} label="">
              <LView className="h-[10px] relative shrink-0 w-[20px]" node="1:6994" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["a2721e4d996721bc.svg"]} />
              </LView>
            </LView>
          </LView>
        </LView>
      </LView></LView>;
}
function LearningFrame_1_7018() {
  return <LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start relative  w-full pb-[20px]" node="1:7018" name="17. Đọc tài liệu & Highlight AI"><LView className=" backdrop-blur-[24px] content-stretch drop-shadow-[0px_1px_4px_#0000000a] flex flex-col items-start    relative w-full" node="1:7248" name="Header">
        <LView className="absolute bg-[var(--nền\/màn,#f9f9ff)] inset-0 opacity-80" node="52:6900" name="Nền" />
        <LView className="content-stretch flex gap-[8px] h-[64px] items-center px-[16px] relative shrink-0 w-full" node="1:7249" name="Container">
          <LView className="content-stretch flex flex-[1_0_0] gap-[4px] items-center min-w-px relative" node="1:7250" name="Container">
            <LView className="content-stretch flex h-[44px] items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-[32.63px]" node="1:7251" name="Button - Quay lại" action={true} label="">
              <LView className="h-[18.333px] relative shrink-0 w-[10.794px]" node="1:7252" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["7ba4bf8950970c34.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col items-start overflow-clip pr-[2.47px] relative shrink-0" node="1:7254" name="Heading 1">
              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[18px] text-[color:var(--chữ\/chính,#111c2d)] text-ellipsis tracking-[-0.18px] whitespace-nowrap" node="1:7255">
                <LText className="leading-[24px]" node="1:7255">Đọc tài liệu</LText>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex gap-[4px] items-center relative shrink-0" node="1:7256" name="Container">
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:7257" name="Button - Đánh dấu bài học" action={true} label="">
              <LView className="h-[16.5px] relative shrink-0 w-[12.833px]" node="1:7258" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["8c15ee96020630ab.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:7260" name="Button - Chia sẻ tài liệu" action={true} label="">
              <LView className="h-[18.333px] relative shrink-0 w-[16.5px]" node="1:7261" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["19c1e84b768c8ca9.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:7263" name="Button - Tùy chọn khác" action={true} label="">
              <LView className="h-[14.667px] relative shrink-0 w-[3.667px]" node="1:7264" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["a0202b3705042d3c.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col h-[32px] items-start pl-[6px] relative shrink-0 w-[38px]" node="1:7266" name="Margin">
              <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[32px]" node="1:7267" name="Background">
                <LView className="relative shrink-0 size-[12px]" node="1:7268" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2bb1ac0568df24a4.svg"]} />
                </LView>
              </LView>
            </LView>
          </LView>
        </LView>
      </LView><LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start  relative shrink-0 w-full" node="1:7019" name="Main">
        <LView className="flex flex-col w-full" node="1:7020" name="Container"><LView className=" bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex items-center justify-between  px-[12px] py-[8px]   relative w-full" node="1:7184" name="Section - Document Sub-Header & Reading Utility Bar">
            <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:7185" name="Container">
              <LView className="bg-[var(--lỗi\/nền,#ffdad6)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex items-center justify-center relative rounded-[var(--bo-góc\/8,8px)] shrink-0 size-[32px]" node="1:7186" name="Background+Shadow">
                <LView className="relative shrink-0 size-[15px]" node="1:7187" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["9a3efb7222701fc4.svg"]} />
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col gap-[2px] items-start relative shrink-0" node="1:7189" name="Container">
                <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:7190" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] text-ellipsis tracking-[0.12px] whitespace-nowrap" node="1:7191">
                    <LText className="leading-[16px]" node="1:7191">Mobile_Development_Ch4_BLoC.pdf</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:7192" name="Container">
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[6px]" node="1:7193" name="Background" />
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7194" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:7195">
                      <LText className="leading-[14px]" node="1:7195">Trang 14 / 48 (29%)</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
            <LView className="content-stretch flex gap-[4px] items-center relative shrink-0" node="1:7196" name="Quick Tool Action Badges">
              <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[36px]" node="1:7197" name="Button" action={true} label="">
                <LView className="h-[13.333px] relative shrink-0 w-[15px]" node="1:7198" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["8bc1685b47839ccf.svg"]} />
                </LView>
              </LView>
              <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[36px]" node="1:7200" name="Button" action={true} label="">
                <LView className="relative shrink-0 size-[15px]" node="1:7201" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["e1f030050aade218.svg"]} />
                </LView>
              </LView>
              <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[36px]" node="1:7203" name="Button" action={true} label="">
                <LView className="h-[11.894px] relative shrink-0 w-[17.417px]" node="1:7204" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["e05dbcf8819bbc13.svg"]} />
                </LView>
              </LView>
            </LView>
          </LView><LView className=" bg-[var(--nền\/phụ-2,#e7eeff)] h-[4px]  overflow-clip   relative w-full" node="1:7021" name="Reading Progress Bar">
            <LView className="absolute bg-[var(--chính\/mặc-định,#004cdc)] inset-[0_70.9%_0_0] rounded-[var(--bo-góc\/tròn,9999px)]" node="1:7022" name="Background" />
          </LView><LView className=" content-stretch flex flex-col gap-[12px] items-start  p-[12px]   relative w-full" node="1:7023" name="Main Document Page Canvas (A4 Simulated tactile paper)">
            <LView className="bg-[var(--nền\/thẻ,white)]  overflow-clip relative rounded-[var(--bo-góc\/12,12px)] shadow-[0px_4px_6px_-1px_#0000001a,0px_2px_4px_-2px_#0000001a] shrink-0 w-full flex flex-col p-[16px] gap-[16px]" node="1:7024" name="Article - Paper Sheet Container"><LView className=" content-stretch flex items-center justify-between  pb-[8px]   relative w-full" node="1:7025" name="Academic Page Meta Watermark">
                <LView className="content-stretch flex flex-col items-start pr-[3.28px] relative shrink-0" node="1:7026" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/mờ,#686b7c)] tracking-[0.55px] w-[201px]" node="1:7027">
                    <LText className="leading-[14px]" node="1:7027">Chuyên ngành Kỹ thuật Phần mềm • UIT</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-col items-start pl-[8px] pr-[40.09px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7028" name="Background">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Medium'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:7029">
                    <LText className="leading-[14px] mb-0" node="1:7029">Bản quyền học</LText>
                    <LText className="leading-[14px]" node="1:7029">thuật 2026</LText>
                  </LView>
                </LView>
              </LView><LView className=" content-stretch flex flex-col gap-[4px] items-start    relative w-full" node="1:7030" name="Chapter Header" action={true} label="Học phần: Lập trình Di động Nâng cao Chương 4: Kiến trúc BLoC (Business Logic Component) Giảng viên: TS. Nguyễn Thanh H. • Tuần học thứ 6">
                <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex gap-[6px] items-center px-[10px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7031" name="Paragraph+Background">
                  <LView className="h-[10.5px] relative shrink-0 w-[12.833px]" node="1:7032" name="Icon">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["f089ead7da8e3f0b.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:7033">
                    <LText className="leading-[14px]" node="1:7033">Học phần: Lập trình Di động Nâng cao</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:7034" name="Heading 2">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[22px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[-0.55px] w-full" node="1:7035">
                    <LText className="leading-[28px] mb-0" node="1:7035">Chương 4: Kiến trúc BLoC</LText>
                    <LText className="leading-[28px]" node="1:7035">(Business Logic Component)</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:7036" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="1:7037">
                    <LText className="leading-[18px]" node="1:7037">Giảng viên: TS. Nguyễn Thanh H. • Tuần học thứ 6</LText>
                  </LView>
                </LView>
              </LView><LText className="     relative w-full leading-[21px]" node="1:7038" name="Core Academic Paragraph 1"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7038">BLoC là mô hình quản lý trạng thái phân tách </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7038">{`hoàn toàn và rõ ràng giữa tầng `} </LText><LText className="[word-break:break-word]  font-['Be_Vietnam_Pro:SemiBold']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify   whitespace-nowrap leading-[21px]" node="1:7041" name="Strong"><LText className="       leading-[22.75px]" node="1:7041">Presentation </LText><LText className="       leading-[22.75px]" node="1:7041">(Giao diện) </LText> </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7038">{` và tầng `} </LText><LText className="[word-break:break-word]  font-['Be_Vietnam_Pro:SemiBold']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify   whitespace-nowrap leading-[21px]" node="1:7045" name="Strong"><LText className="       leading-[22.75px]" node="1:7045">Business Logic (Nghiệp vụ </LText><LText className="       leading-[22.75px]" node="1:7045">ứng dụng) </LText> </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7038">{` thông qua cơ chế phản ứng dòng dữ`} </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7038">liệu (Streams). Trong quy trình chuẩn, các sự </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7038">{`kiện người dùng từ UI sẽ bắn ra các `} </LText><LText className=" bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch    px-[6px] rounded-[var(--bo-góc\/8,8px)]  [word-break:break-word]   font-['Be_Vietnam_Pro:Regular']  leading-[0] not-italic  shrink-0 text-[14px] text-[color:var(--chính\/mặc-định,#004cdc)] text-justify whitespace-nowrap leading-[22.75px]" node="1:7038">Event </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7038">, khối </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7038">BLoC tiếp nhận qua Sink, xử lý logic tương ứng và </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7038">{`phát ngược ra các `} </LText><LText className=" bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch    px-[6px] rounded-[var(--bo-góc\/8,8px)]  [word-break:break-word]   font-['Be_Vietnam_Pro:Regular']  leading-[0] not-italic  shrink-0 text-[14px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] text-justify whitespace-nowrap leading-[22.75px]" node="1:7038">State </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7038">{` để UI tự động render`} </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7038">lại. </LText></LText><LView className=" bg-gradient-to-t content-stretch flex flex-col from-[#f9f9ff] items-start  pb-[16px] pt-[6px] px-[12px]  to-[#f9f9ff00]  via-1/2 via-[#f9f9fff2] relative w-full" node="1:7206" name="Section - Bottom AI Copilot Quick Assistant Sheet (Sticky Bottom Docking)">
            <LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex flex-col gap-[6px] items-start p-[12px] relative rounded-[var(--bo-góc\/16,16px)] shrink-0 w-full" node="1:7207" name="Background+Border">
              <LView className="absolute inset-0 rounded-[var(--bo-góc\/16,16px)] shadow-[0px_10px_25px_-4px_#2b66ff1f,0px_6px_16px_-2px_#1e293b0f]" node="1:7208" name="Overlay+Shadow" />
              <LView className="relative shrink-0 w-full" node="1:7209" name="Mascot Greeting & Header Header Bar">
                <LView className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-between relative size-full">
                  <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:7210" name="Container">
                    <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[28px]" node="1:7211" name="Mascot Mini 3D Avatar">
                      <LView className="h-[12.667px] relative shrink-0 w-[14.667px]" node="1:7212" name="Container">
                        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["b2127b5551796aff.svg"]} />
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7214" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] whitespace-nowrap" node="1:7215">
                        <LText className="leading-[16px]" node="1:7215">UniBot tóm tắt nhanh trang 14:</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7216" name="Background">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.22px] whitespace-nowrap" node="1:7217">
                      <LText className="leading-[14px]" node="1:7217">Đã đồng bộ AI</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="relative shrink-0 w-full" node="1:7218" name="Quick AI Bullet Points">
                <LView className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[6px] items-start pl-[8px] relative size-full">
                  <LText className=" relative shrink-0 w-full leading-[21px]" node="1:7219" name="Container"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:SemiBold']  leading-[0]  not-italic text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)]  tracking-[0.12px] whitespace-nowrap leading-[16px]" node="1:7219">• </LText><LText className=" content-stretch     pr-[12.73px]  [word-break:break-word]   font-['Be_Vietnam_Pro:SemiBold'] font-normal  leading-[0]  shrink-0 text-[#111c2d] text-[13px] whitespace-nowrap leading-[18px] mb-0" node="1:7219">BLoC = Kiến trúc hướng sự kiện (Event-driven): </LText><LText className=" content-stretch     pr-[12.73px]  [word-break:break-word]   font-['Be_Vietnam_Pro:SemiBold'] font-normal  leading-[0]  shrink-0 text-[#111c2d] text-[13px] whitespace-nowrap font-['Be_Vietnam_Pro:Regular'] leading-[18px] text-[#434655]" style={{
                        fontVariationSettings: '"CTGR" 0, "wdth" 100'
                      }} node="1:7219">
                          UI gửi Event → BLoC trả về State.
                         </LText></LText>
                  <LText className=" relative shrink-0 w-full leading-[21px]" node="1:7223" name="Container"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:SemiBold']  leading-[0]  not-italic text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)]  tracking-[0.12px] whitespace-nowrap leading-[16px]" node="1:7223">• </LText><LText className=" content-stretch     pr-[21.27px]  [word-break:break-word]   font-['Be_Vietnam_Pro:SemiBold']  leading-[0] not-italic  shrink-0 text-[#111c2d] text-[13px] whitespace-nowrap mb-0" node="1:7223">
                          <LText className="leading-[18px]">Khả năng kiểm thử tối ưu:</LText>
                          <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:Regular'] leading-[18px] not-italic text-[#434655]">{` Tách biệt 100% logic`}</LText>
                         </LText><LText className=" content-stretch     pr-[21.27px]  [word-break:break-word]   font-['Be_Vietnam_Pro:SemiBold']  leading-[0] not-italic  shrink-0 text-[#111c2d] text-[13px] whitespace-nowrap font-['Be_Vietnam_Pro:Regular'] leading-[18px] text-[#434655]" node="1:7223">khỏi Flutter Widget Tree. </LText></LText>
                </LView>
              </LView>
              <LView className="relative shrink-0 w-full" node="1:7227" name="Quick Action Prompt Pills">
                <LView className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[8px] items-center overflow-auto pt-[6px] relative rounded-[inherit] size-full">
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-[1_0_0] gap-[6px] items-center justify-center min-w-px px-[12px] py-[8px] relative rounded-[var(--bo-góc\/tròn,9999px)]" node="1:7228" name="Button" action={true} label="Hỏi tiếp về BLoC">
                    <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:7229" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.12px] whitespace-nowrap" node="1:7230">
                        <LText className="leading-[16px]" node="1:7230">Hỏi tiếp về BLoC</LText>
                      </LView>
                    </LView>
                    <LView className="relative shrink-0 size-[13.333px]" node="1:7231" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["4831d94168e56b8a.svg"]} />
                    </LView>
                  </LView>
                  <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-[1_0_0] gap-[6px] items-center justify-center min-w-px px-[12px] py-[8px] relative rounded-[var(--bo-góc\/tròn,9999px)]" node="1:7233" name="Button" action={true} label="Tạo 5 flashcards">
                    <LView className="h-[13.333px] relative shrink-0 w-[10.667px]" node="1:7234" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["34239b7baa4033d2.svg"]} />
                    </LView>
                    <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:7236" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.12px] whitespace-nowrap" node="1:7237">
                        <LText className="leading-[16px]" node="1:7237">Tạo 5 flashcards</LText>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="relative shrink-0 w-full" node="1:7238" name="Mini Search / Follow-up Input Field">
                <LView className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[8px] items-center pt-[8px] relative size-full">
                  <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex flex-[1_0_0] gap-[8px] items-center min-w-px px-[12px] py-[8px] relative rounded-[var(--bo-góc\/tròn,9999px)]" node="1:7239" name="Background">
                    <LView className="h-[15px] relative shrink-0 w-[14.259px]" node="1:7240" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["d0b70564e325d897.svg"]} />
                    </LView>
                    <LView className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px overflow-clip py-px relative" node="1:7242" name="Input" action={true} label="Hỏi UniBot về đoạn văn vừa đọc...">
                      <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:7243" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/mờ,#686b7c)] w-full" node="1:7244">
                          <LText className="leading-[normal]" node="1:7244">Hỏi UniBot về đoạn văn vừa đọc...</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[36px]" node="1:7245" name="Button - Gửi câu hỏi" action={true} label="">
                    <LView className="h-[12px] relative shrink-0 w-[14.25px]" node="1:7246" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["100cf99d74d9398f.svg"]} />
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView><LView className=" bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex flex-col items-center justify-center  p-[12px]  rounded-[var(--bo-góc\/12,12px)]  relative w-full" node="1:7060" name="Diagram Illustration Block: Flow Architecture">
                <LView className="content-stretch flex flex-col items-start pb-[8px] pr-[74.17px] relative shrink-0" node="1:7061" name="Margin">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/mờ,#686b7c)] tracking-[0.55px] whitespace-nowrap" node="1:7062">
                    <LText className="leading-[14px] mb-0" node="1:7062">Sơ đồ 4.2: dòng dữ liệu đơn hướng</LText>
                    <LText className="leading-[14px]" node="1:7062">(unidirectional data flow)</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex items-center justify-between max-w-[384px] py-[8px] relative shrink-0 w-full" node="1:7063" name="Container">
                  <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col items-center p-[8px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-[66.55px]" node="1:7064" name="Node 1: UI View">
                    <LView className="content-stretch flex flex-col h-[32px] items-start pb-[4px] relative shrink-0 w-[28px]" node="1:7065" name="Margin">
                      <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[28px]" node="1:7066" name="Background">
                        <LView className="h-[14px] relative shrink-0 w-[11.55px]" node="1:7067" name="Container">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["c1400bf28e8ec68c.svg"]} />
                        </LView>
                      </LView>
                    </LView>
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.22px] whitespace-nowrap" node="1:7069">
                      <LText className="leading-[14px]" node="1:7069">UI View</LText>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0" node="1:7070" name="Margin">
                      <LView className="content-stretch flex flex-col items-center pl-[7.45px] pr-[7.47px] relative shrink-0" node="1:7071" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--chữ\/phụ,#434655)] text-center whitespace-nowrap" node="1:7072">
                          <LText className="leading-[10px] mb-0" node="1:7072">Widget</LText>
                          <LText className="leading-[10px]" node="1:7072">Tree</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-center px-[4px] relative shrink-0" node="1:7073" name="Arrow Event">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7074" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--chính\/mặc-định,#004cdc)] whitespace-nowrap" node="1:7075">
                        <LText className="leading-[15px]" node="1:7075">Event ⚡</LText>
                      </LView>
                    </LView>
                    <LView className="h-[6.75px] relative shrink-0 w-[14.25px]" node="1:7076" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["c20a43a634deaaff.svg"]} />
                    </LView>
                  </LView>
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col items-center p-[8px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-[66.56px]" node="1:7078" name="Node 2: BLoC Core">
                    <LView className="content-stretch flex flex-col h-[32px] items-start pb-[4px] relative shrink-0 w-[28px]" node="1:7079" name="Margin">
                      <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[28px]" node="1:7080" name="Overlay">
                        <LView className="absolute bg-[var(--nền\/thẻ,white)] inset-0 opacity-20 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6903" name="Nền" />
                        <LView className="h-[13.333px] relative shrink-0 w-[12.675px]" node="1:7081" name="Container">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["20aa68e84a961ead.svg"]} />
                        </LView>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-center pl-[9.81px] pr-[9.82px] relative shrink-0" node="1:7083" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.22px] whitespace-nowrap" node="1:7084">
                        <LText className="leading-[14px] mb-0" node="1:7084">BLoC</LText>
                        <LText className="leading-[14px]" node="1:7084">Core</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0" node="1:7085" name="Margin">
                      <LView className="content-stretch flex flex-col items-center opacity-80 pl-[7.55px] pr-[7.56px] relative shrink-0" node="1:7086" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center whitespace-nowrap" node="1:7087">
                          <LText className="leading-[10px] mb-0" node="1:7087">Stream</LText>
                          <LText className="leading-[10px]" node="1:7087">Sink</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-center px-[4px] relative shrink-0" node="1:7088" name="Arrow State">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7089" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] whitespace-nowrap" node="1:7090">
                        <LText className="leading-[15px]" node="1:7090">State 📦</LText>
                      </LView>
                    </LView>
                    <LView className="h-[6.75px] relative shrink-0 w-[14.25px]" node="1:7091" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["f4ae3e4bee355741.svg"]} />
                    </LView>
                  </LView>
                  <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col items-center p-[8px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-[71.81px]" node="1:7093" name="Node 3: Rendered UI">
                    <LView className="content-stretch flex flex-col h-[32px] items-start pb-[4px] relative shrink-0 w-[28px]" node="1:7094" name="Margin">
                      <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[28px]" node="1:7095" name="Background">
                        <LView className="h-[9.333px] relative shrink-0 w-[12px]" node="1:7096" name="Container">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["c5141858a9e99ff5.svg"]} />
                        </LView>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-center px-[6.69px] relative shrink-0" node="1:7098" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.22px] whitespace-nowrap" node="1:7099">
                        <LText className="leading-[14px] mb-0" node="1:7099">Rebuild</LText>
                        <LText className="leading-[14px]" node="1:7099">UI</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0" node="1:7100" name="Margin">
                      <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:7101" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[10px] text-[color:var(--chữ\/phụ,#434655)] text-center whitespace-nowrap" node="1:7102">
                          <LText className="leading-[10px]" node="1:7102">BlocBuilder</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView><LView className=" content-stretch flex flex-col items-start    relative w-full" node="1:7133" name="Core Academic Paragraph 2 with Active AI Highlight Selection">
                <LText className=" relative shrink-0 w-full leading-[21px]" node="1:7134" name="Academic Paragraph with Highlighting Active"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7134">Khác với các kiến trúc như MVC truyền thống </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7134">hay Provider cơ bản, BLoC đảm bảo tính độc lập </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7134">{`tuyệt đối giữa các tầng logic. `} </LText><LText className=" drop-shado   rounded-[var(--bo-góc\/8,8px)]    [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chính\/chữ-trên-nền-chọn,#00164e)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7134">{` Tầng`} </LText><LText className=" drop-shado   rounded-[var(--bo-góc\/8,8px)]    [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chính\/chữ-trên-nền-chọn,#00164e)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7134">Presentation không bao giờ can thiệp trực tiếp </LText><LText className=" drop-shado   rounded-[var(--bo-góc\/8,8px)]    [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chính\/chữ-trên-nền-chọn,#00164e)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7134">{`vào database hoặc logic tính toán nghiệp vụ. `} </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7134">Điều này đem lại lợi thế vượt bậc về khả năng </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap " node="1:7134">
                      <LText className="leading-[22.75px]">{`viết `}</LText>
                      <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[22.75px] not-italic">Unit Test</LText>
                      <LText className="leading-[22.75px]">{` độc lập mà không cần khởi tạo`}</LText>
                     </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7134">giao diện ứng dụng (Widget Testing), đồng thời </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7134">tái sử dụng BLoC trên nhiều nền tảng khác nhau </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7134">như Flutter Web, Desktop mà không thay đổi bất </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-justify  whitespace-nowrap leading-[22.75px]" node="1:7134">kỳ dòng mã xử lý dữ liệu nào. </LText></LText>
                <LView className=" content-stretch flex h-[44px] items-start justify-center    relative w-full" node="1:7150" name="Interactive AI Contextual Floating Palette (Tier 2 Elevation)">
                  <LView className="flex gap-[8px] items-center w-full py-[8px]" node="1:7151" name="Horizontal Scroll">
                    <LView className="absolute bg-[var(--nền\/thẻ,white)] inset-0 opacity-95 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6901" name="Nền" />
                    <LView className="  bg-[var(--chính\/mặc-định,#004cdc)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[4px] items-center  px-[12px] py-[6px] rounded-[var(--bo-góc\/tròn,9999px)]  relative" node="1:7152" name="Button" action={true} label="Giải thích đơn giản">
                      <LView className="relative shrink-0 size-[13.75px]" node="1:7153" name="Container">
                        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["c60ba678f1cd4717.svg"]} />
                      </LView>
                      <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:7155" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.12px] whitespace-nowrap" node="1:7156">
                          <LText className="leading-[16px]" node="1:7156">Giải thích đơn giản</LText>
                        </LView>
                      </LView>
                    </LView>
                    <LView className="  bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex gap-[4px] items-center  px-[12px] py-[6px] rounded-[var(--bo-góc\/tròn,9999px)]  relative" node="1:7157" name="Button" action={true} label="Tạo Flashcard">
                      <LView className="h-[11.917px] relative shrink-0 w-[12.524px]" node="1:7158" name="Container">
                        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["1510bb588b89227d.svg"]} />
                      </LView>
                      <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:7160" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.12px] whitespace-nowrap" node="1:7161">
                          <LText className="leading-[16px]" node="1:7161">Tạo Flashcard</LText>
                        </LView>
                      </LView>
                    </LView>
                    <LView className="  bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex gap-[4px] items-center  px-[12px] py-[6px] rounded-[var(--bo-góc\/tròn,9999px)]  relative" node="1:7162" name="Button" action={true} label="Tạo câu hỏi">
                      <LView className="relative shrink-0 size-[12.5px]" node="1:7163" name="Container">
                        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["746617d7fb850d4b.svg"]} />
                      </LView>
                      <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:7165" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.12px] whitespace-nowrap" node="1:7166">
                          <LText className="leading-[16px]" node="1:7166">Tạo câu hỏi</LText>
                        </LView>
                      </LView>
                    </LView>
                    <LView className="  bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center  rounded-[var(--bo-góc\/tròn,9999px)] size-[32px]  relative" node="1:7167" name="Button" action={true} label="">
                      <LView className="h-[11.667px] relative shrink-0 w-[12px]" node="1:7168" name="Container">
                        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["17a0ce437a191caa.svg"]} />
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView><LView className=" bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-col gap-[8px] items-start  p-[12px]  rounded-[var(--bo-góc\/12,12px)]  relative w-full" node="1:7103" name="Additional Academic Key Points Card">
                <LView className="content-stretch flex gap-[8px] items-center relative shrink-0 w-full" node="1:7104" name="Container">
                  <LView className="h-[15.75px] relative shrink-0 w-[16.5px]" node="1:7105" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2fb583e46b033746.svg"]} />
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7107" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:7108">
                      <LText className="leading-[18px]" node="1:7108">Quy tắc vàng của BLoC Pattern:</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col gap-[6px] items-start pl-[8px] relative shrink-0 w-full" node="1:7109" name="List">
                  <LView className="content-stretch flex gap-[8px] items-start relative shrink-0 w-full" node="1:7110" name="Item">
                    <LView className="content-stretch flex flex-col h-[12px] items-start pt-[6px] relative shrink-0 w-[6px]" node="1:7111" name="Margin">
                      <LView className="bg-[var(--chính\/mặc-định,#004cdc)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[6px]" node="1:7112" name="Background" />
                    </LView>
                    <LView className="content-stretch flex flex-col items-start pr-[15.37px] relative shrink-0" node="1:7113" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:7114">
                        <LText className="leading-[18px] mb-0" node="1:7114">Input vào BLoC chỉ duy nhất thông qua các</LText>
                        <LText className="leading-[18px]" node="1:7114">Sự kiện (Events / Sink).</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex gap-[8px] items-start relative shrink-0 w-full" node="1:7115" name="Item">
                    <LView className="content-stretch flex flex-col h-[12px] items-start pt-[6px] relative shrink-0 w-[6px]" node="1:7116" name="Margin">
                      <LView className="bg-[var(--chính\/mặc-định,#004cdc)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[6px]" node="1:7117" name="Background" />
                    </LView>
                    <LView className="content-stretch flex flex-col items-start pr-[28.72px] relative shrink-0" node="1:7118" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:7119">
                        <LText className="leading-[18px] mb-0" node="1:7119">Output phát ra từ BLoC chỉ duy nhất dưới</LText>
                        <LText className="leading-[18px]" node="1:7119">dạng Trạng thái (States / Stream).</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex gap-[8px] items-start relative shrink-0 w-full" node="1:7120" name="Item">
                    <LView className="content-stretch flex flex-col h-[12px] items-start pt-[6px] relative shrink-0 w-[6px]" node="1:7121" name="Margin">
                      <LView className="bg-[var(--chính\/mặc-định,#004cdc)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[6px]" node="1:7122" name="Background" />
                    </LView>
                    <LText className=" relative shrink-0 w-[288px] leading-[21px]" node="1:7123" name="Container"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[18px]" node="1:7123">Không bao giờ giữ tham chiếu của </LText><LText className=" bg-[var(--nền\/màn,#f9f9ff)]   rounded-[var(--bo-góc\/8,8px)]    [word-break:break-word]    font-['Roboto_Mono:Regular'] font-normal  leading-[0]  text-[11px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[18px]" node="1:7123">BuildContext </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[18px]" node="1:7123">{` bên trong BLoC.`} </LText></LText>
                  </LView>
                </LView>
              </LView><LView className=" content-stretch flex items-center justify-between  pt-[8px]   relative w-full" node="1:7128" name="Page Footer Numbers">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7129" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/mờ,#686b7c)] whitespace-nowrap" node="1:7130">
                    <LText className="leading-[16.5px]" node="1:7130">Tài liệu: Lập trình Di động 2026</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7131" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:7132">
                    <LText className="leading-[16.5px]" node="1:7132">Trang 14</LText>
                  </LView>
                </LView>
              </LView></LView>
            <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[12px] items-center p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:7170" name="Visual Snapshot: Real-world Companion Classroom (Rich Visual Asset)">
              <LView className="max-w-[366px] relative rounded-[var(--bo-góc\/8,8px)] shadow-[0px_1px_2px_0px_#0000000d] shrink-0 size-[80px]" node="1:7171" name="AB6AXuDSNBtSoPYcLFpFmsAn7cGJbTaPxcvJUgzmSTumg8kczFrDcQiEIOOlatswXwqFIzVckGAOZubdBooiWuy4jQfvWZSjGSoDMhshEFjubkOiqIFJ2EdoGomXYJq40XDGjGJOO2p81lSpID9b_pqoUOfwlqbA09lAvo_6Yu-fuQSEsdsFtVPN-VyW1-kYN5G6V91wpaa8-5jIihnX4N9vvi9P0-sqzmUoEBZ_tirnUg">
                <LView className="absolute inset-0 overflow-hidden pointer-events-none rounded-[var(--bo-góc\/8,8px)]">
                  <LImage alt="" className="absolute h-full left-[-41.76%] max-w-none top-0 w-[183.51%]" src={learningMoreAssets["ba906c8943eaeac7.png"]} />
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px pt-[5px] relative" node="1:7172" name="Container">
                <LView className="bg-[var(--ai\/nền,#eaddff)] content-stretch flex items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7173" name="Background">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--ai\/mặc-định,#712ae2)] tracking-[0.22px] whitespace-nowrap" node="1:7174">
                    <LText className="leading-[14px]" node="1:7174">Tài liệu bổ trợ</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start overflow-clip pt-[3px] relative shrink-0 w-full" node="1:7175" name="Heading 4">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[14px] text-[color:var(--chữ\/chính,#111c2d)] text-ellipsis w-full" node="1:7176">
                    <LText className="leading-[18px]" node="1:7176">Ví dụ thực tế: Flutter Shopping Cart with BLoC</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:7177" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="1:7178">
                    <LText className="leading-[18px]" node="1:7178">Mã nguồn mẫu từ phòng Lab Công…</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex gap-[4px] items-center pt-[6px] relative shrink-0" node="1:7179" name="Button" action={true} label="Tải file mã nguồn (.zip)">
                  <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:7180" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] text-center tracking-[0.22px] whitespace-nowrap" node="1:7181">
                      <LText className="leading-[14px]" node="1:7181">Tải file mã nguồn (.zip)</LText>
                    </LView>
                  </LView>
                  <LView className="relative shrink-0 size-[9.333px]" node="1:7182" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["18118d854d0b3ed4.svg"]} />
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView></LView>
      </LView></LView>;
}
function LearningFrame_1_7798() {
  return <LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start relative  w-full pb-[20px]" node="1:7798" name="15. Tiến độ môn học & Điểm số chi tiết"><LView className=" backdrop-blur-[24px] content-stretch drop-shadow-[0px_1px_4px_#0000000a] flex flex-col items-start    relative w-full" node="1:8071" name="Header">
        <LView className="absolute bg-[var(--nền\/màn,#f9f9ff)] inset-0 opacity-80" node="52:6892" name="Nền" />
        <LView className="content-stretch flex gap-[8px] h-[64px] items-center px-[16px] relative shrink-0 w-full" node="1:8072" name="Container">
          <LView className="content-stretch flex flex-[1_0_0] gap-[6px] items-center min-w-px relative" node="1:8073" name="Container">
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:8074" name="Button - Quay lại" action={true} label="">
              <LView className="relative shrink-0 size-[16px]" node="1:8075" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["74d41173b4d0d732.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" node="1:8077" name="Heading 1">
              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:8078">
                <LText className="leading-[22px]" node="1:8078">Tiến độ điểm số môn học</LText>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:8079" name="Container">
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:8080" name="Button - Chia sẻ hoặc Xuất file" action={true} label="">
              <LView className="h-[21px] relative shrink-0 w-[16px]" node="1:8081" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["b56162d6c1f599ec.svg"]} />
              </LView>
            </LView>
            <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[32px]" node="1:8083" name="Background">
              <LView className="relative shrink-0 size-[12px]" node="1:8084" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2bb1ac0568df24a4.svg"]} />
              </LView>
            </LView>
          </LView>
        </LView>
      </LView><LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start min-h-[780px]  px-[16px] relative shrink-0 w-full" node="1:7799" name="Main">
        <LView className="content-stretch flex flex-col items-start pb-[16px] relative shrink-0 w-full" node="1:7800" name="Container">
          <LView className="content-stretch flex flex-col gap-[8px] items-start pt-[6px] relative shrink-0 w-full" node="1:7801" name="Section - 1. Header môn học & Tổng quan GPA dự kiến">
            <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:7802" name="Course Selector Chip & Dropdown">
              <LView className="content-stretch flex gap-[6px] items-center px-[12px] py-[6px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7803" name="Overlay">
                <LView className="absolute bg-[var(--nền\/chọn,#dce1ff)] inset-0 opacity-60 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6896" name="Nền" />
                <LView className="h-[11.333px] relative shrink-0 w-[14.167px]" node="1:7804" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["7564a3b7cd9d6e29.svg"]} />
                </LView>
                <LView className="content-stretch flex flex-col items-start max-w-[200px] overflow-clip pr-[2.12px] relative shrink-0" node="1:7806" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[12px] text-[color:var(--chính\/chữ-trên-nền-chọn,#00164e)] text-ellipsis tracking-[-0.3px] whitespace-nowrap" node="1:7807">
                    <LText className="leading-[16px]" node="1:7807">IT008 • Lập trình Thiết bị Di động</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex flex-col items-start pl-[6px] pr-[15.9px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7808" name="Background">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/trên-nền-màu,white)] whitespace-nowrap" node="1:7809">
                    <LText className="leading-[16px] mb-0" node="1:7809">4</LText>
                    <LText className="leading-[16px]" node="1:7809">TC</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex gap-[4px] items-center px-[12px] py-[6px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7810" name="Button" action={true} label="Đổi môn">
                <LView className="content-stretch flex flex-col items-center pl-[5.53px] pr-[5.55px] relative shrink-0" node="1:7811" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.12px] whitespace-nowrap" node="1:7812">
                    <LText className="leading-[16px] mb-0" node="1:7812">Đổi</LText>
                    <LText className="leading-[16px]" node="1:7812">môn</LText>
                  </LView>
                </LView>
                <LView className="h-[4.933px] relative shrink-0 w-[8px]" node="1:7813" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["dbce7b84b7b74b37.svg"]} />
                </LView>
              </LView>
            </LView>
            <LView className="content-stretch flex gap-[6px] items-center px-[4px] relative shrink-0 w-full" node="1:7815" name="Instructor & Term Metadata">
              <LView className="h-[12px] relative shrink-0 w-[14.667px]" node="1:7816" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["6470524490b35e2f.svg"]} />
              </LView>
              <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7818" name="Container">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Medium'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:7819">
                  <LText className="leading-[18px]" node="1:7819">TS. Nguyễn Nhật Hải</LText>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7820" name="Container">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/mờ,#686b7c)] whitespace-nowrap" node="1:7821">
                  <LText className="leading-[18px]" node="1:7821">•</LText>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7822" name="Container">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:7823">
                  <LText className="leading-[18px]" node="1:7823">Học kỳ 1 (2024–2025)</LText>
                </LView>
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col gap-[12px] items-start overflow-clip p-[16px] relative rounded-[var(--bo-góc\/12,12px)] shadow-[0px_1px_2px_0px_#0000000d] shrink-0 w-full" node="1:7824" style={{
            backgroundImage: "linear-gradient(154.598811324586deg, rgb(255, 255, 255) 0%, rgb(240, 243, 255) 50%, rgba(220, 225, 255, 0.2) 100%)"
          }} name="AI Projected Grade Hero Card">
              <LView className="absolute bg-[var(--chính\/mặc-định,#004cdc)] blur-[40px] bottom-[-24px] opacity-5 right-[-24px] rounded-[var(--bo-góc\/tròn,9999px)] size-[128px]" node="1:7825" name="Overlay+Blur" />
              <LView className="content-stretch flex items-start justify-between relative shrink-0 w-full" node="1:7826" name="Container">
                <LView className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" node="1:7827" name="Container">
                  <LView className="content-stretch flex gap-[4px] items-center relative shrink-0 w-full" node="1:7828" name="Container">
                    <LView className="bg-[var(--chính\/mặc-định,#004cdc)] h-[8px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-[6.98px]" node="1:7829" name="Background" />
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.55px] w-[171px]" node="1:7830">
                      <LText className="leading-[14px]" node="1:7830">Điểm tổng kết dự kiến (AI đề xuất)</LText>
                    </LView>
                  </LView>
                  <LText className=" relative shrink-0 w-full leading-[21px]" node="1:7831" name="Container"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Bold']  leading-[0]  not-italic text-[30px] text-[color:var(--chính\/mặc-định,#004cdc)]  tracking-[-0.75px] whitespace-nowrap leading-[38px]" node="1:7831">8,9 </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:SemiBold']  leading-[0]  not-italic text-[16px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[22px]" node="1:7831">/ 10 </LText><LText className=" content-stretch     pl-[8px]  bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch    px-[10px] py-[2px]  rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 [word-break:break-word]   font-['Be_Vietnam_Pro:SemiBold']  leading-[0] not-italic  shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.12px] whitespace-nowrap leading-[16px]" node="1:7831">A (3,8 / 4,0) </LText></LText>
                </LView>
                <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex gap-[3.99px] items-center px-[10px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7837" name="Background">
                  <LView className="relative shrink-0 size-[11.667px]" node="1:7838" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["b78501e5970fd47f.svg"]} />
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pr-[10.84px] relative shrink-0" node="1:7840" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/chữ-trên-nền,#00201d)] tracking-[0.22px] whitespace-nowrap" node="1:7841">
                      <LText className="leading-[14px] mb-0" node="1:7841">Top 8%</LText>
                      <LText className="leading-[14px]" node="1:7841">lớp</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col gap-[6px] items-start pt-[6px] relative shrink-0 w-full" node="1:7842" name="Goal progress bar & trajectory indicator">
                <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:7843" name="Container">
                  <LView className="content-stretch flex gap-[4px] items-center relative shrink-0" node="1:7844" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:7845">
                      <LText className="leading-[14px]" node="1:7845">Mục tiêu:</LText>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7846" name="Strong">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.22px] whitespace-nowrap" node="1:7847">
                        <LText className="leading-[14px]" node="1:7847">A (≥ 8,5)</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex gap-[2px] items-center relative shrink-0" node="1:7848" name="Container">
                    <LView className="h-[7px] relative shrink-0 w-[11.667px]" node="1:7849" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["110d703482a96a48.svg"]} />
                    </LView>
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.22px] whitespace-nowrap" node="1:7851">
                      <LText className="leading-[14px]" node="1:7851">+0,4 trên mục tiêu</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex h-[10px] items-start overflow-clip relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-full" node="1:7852" name="Segmented progress bar">
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] h-full relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-[221.67px]" node="1:7853" name="Background" />
                </LView>
                <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:7854" name="Container">
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7855" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:7856">
                      <LText className="leading-[14px]" node="1:7856">68% lộ trình hoàn tất (3/4 cột điểm)</LText>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7857" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Medium'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:7858">
                      <LText className="leading-[14px]" node="1:7858">Còn 1 cột cuối kỳ</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex flex-col items-start pt-[16px] relative shrink-0 w-full" node="1:7859" name="Section - 2. UniBot AI Cố vấn Điểm số (Grade Simulator & AI Insights):margin">
            <LView className="bg-gradient-to-r content-stretch flex flex-col from-[#8a4cfc26] gap-[12px] items-start overflow-clip p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shadow-[0px_1px_2px_0px_#0000000d] shrink-0 to-[#f0f3ff] via-1/2 via-[#004cdc1a] w-full" node="1:7860" name="Section - 2. UniBot AI Cố vấn Điểm số (Grade Simulator & AI Insights)">
              <LView className="content-stretch flex gap-[8px] items-start relative shrink-0 w-full" node="1:7861" name="Container">
                <LView className="bg-[var(--ai\/mặc-định,#712ae2)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/16,16px)] shrink-0 size-[48px]" node="1:7862" name="UniBot 3D Avatar Concept">
                  <LView className="absolute left-0 rounded-[var(--bo-góc\/16,16px)] shadow-[0px_4px_6px_-1px_#0000001a,0px_2px_4px_-2px_#0000001a] size-[48px] top-0" node="1:7863" name="UniBot 3D Avatar Concept:shadow" />
                  <LView className="h-[20.583px] relative shrink-0 w-[23.833px]" node="1:7864" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["5b7f391dd7c6c483.svg"]} />
                  </LView>
                  <LView className="absolute bg-[var(--hoàn-thành\/nền,#89f5e7)] border-2 border-[var(--nền\/thẻ,white)] border-solid right-[-4px] rounded-[var(--bo-góc\/tròn,9999px)] size-[14px] top-[-4px]" node="1:7866" name="Background+Border" />
                </LView>
                <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[3.19px] items-start min-w-px relative" node="1:7867" name="Container">
                  <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:7868" name="Container">
                    <LView className="content-stretch flex items-center pr-[18.72px] relative shrink-0" node="1:7869" name="Heading 2">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:7870">
                        <LText className="leading-[22px] mb-0" node="1:7870">{`UniBot Phân tích & Kịch`}</LText>
                        <LText className="leading-[22px]" node="1:7870">bản</LText>
                      </LView>
                    </LView>
                    <LView className="bg-[var(--ai\/nền,#eaddff)] content-stretch flex flex-col items-start pl-[8px] pr-[18.59px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7871" name="Background">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] tracking-[0.22px] w-[44px]" node="1:7872">
                        <LText className="leading-[14px]" node="1:7872">AI đề xuất</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:7873" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[#434655] text-[13px] w-full" node="1:7874">
                      <LText className="mb-0" node="1:7874">
                        <LText className="leading-[21.13px]">{`Chỉ cần bạn đạt từ `}</LText>
                        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[21.13px] not-italic text-[#004cdc]">≥ 8,2 điểm</LText>
                        <LText className="leading-[21.13px]">{` ở Bài thi Cuối`}</LText>
                      </LText>
                      <LText className="mb-0" node="1:7874">
                        <LText className="leading-[21.13px]">{`kỳ (40%), bạn sẽ `}</LText>
                        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:Bold'] leading-[21.13px] not-italic text-[#111c2d]">chắc chắn đạt điểm A</LText>
                      </LText>
                      <LText className="leading-[21.13px] mb-0" node="1:7874">môn này! Đồ án BLoC vừa rồi đạt 9,2 là</LText>
                      <LText className="leading-[21.13px]" node="1:7874">điểm tựa rất vững chắc.</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex gap-[6px] items-start relative shrink-0 w-full" node="1:7875" name="Quick Action Buttons">
                <LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex gap-[6px] items-center justify-center pl-[14.98px] pr-[15px] py-[8px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7876" name="Button" action={true} label="Mô phỏng điểm thi">
                  <LView className="relative shrink-0 size-[12px]" node="1:7877" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["9e54954ae601b8c9.svg"]} />
                  </LView>
                  <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:7879" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] text-center tracking-[0.12px] whitespace-nowrap" node="1:7880">
                      <LText className="leading-[16px]" node="1:7880">Mô phỏng điểm thi</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex gap-[6px] items-center justify-center px-[19.89px] py-[8px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7881" name="Button" action={true} label="Hỏi mẹo ôn thi AI">
                  <LView className="h-[13.333px] relative shrink-0 w-[10px]" node="1:7882" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["0b709825080827c5.svg"]} />
                  </LView>
                  <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:7884" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.12px] whitespace-nowrap" node="1:7885">
                      <LText className="leading-[16px]" node="1:7885">Hỏi mẹo ôn thi AI</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex flex-col items-start pt-[20px] relative shrink-0 w-full" node="1:7886" name="Section - 3. Bảng cơ cấu điểm số (Grade Breakdown):margin">
            <LView className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" node="1:7887" name="Section - 3. Bảng cơ cấu điểm số (Grade Breakdown)">
              <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:7888" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7889" name="Heading 2">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[18px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[-0.45px] whitespace-nowrap" node="1:7890">
                    <LText className="leading-[24px]" node="1:7890">Chi tiết thành phần điểm</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7891" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:7892">
                    <LText className="leading-[14px]" node="1:7892">Quy chế UIT 2024</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="h-[32px] overflow-auto relative shrink-0 w-full" node="1:7893" name="Horizontal Scroll">
                <LView className="-translate-y-1/2 absolute bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex flex-col items-center justify-center left-0 px-[14px] py-[6px] rounded-[var(--bo-góc\/tròn,9999px)] top-[calc(50%-2px)]" node="1:7894" name="Button" action={true} label="Thành phần điểm (4)">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.12px] whitespace-nowrap" node="1:7895">
                    <LText className="leading-[16px]" node="1:7895">Thành phần điểm (4)</LText>
                  </LView>
                </LView>
                <LView className="-translate-y-1/2 absolute bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex flex-col items-center justify-center left-[161.16px] px-[14px] py-[6px] rounded-[var(--bo-góc\/tròn,9999px)] top-[calc(50%-2px)]" node="1:7896" name="Button" action={true} label="Kỹ năng kiến thức">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.12px] whitespace-nowrap" node="1:7897">
                    <LText className="leading-[16px]" node="1:7897">Kỹ năng kiến thức</LText>
                  </LView>
                </LView>
                <LView className="-translate-y-1/2 absolute bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex flex-col items-center justify-center left-[302.86px] px-[14px] py-[6px] rounded-[var(--bo-góc\/tròn,9999px)] top-[calc(50%-2px)]" node="1:7898" name="Button" action={true} label="Chuyên cần & QR">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.12px] whitespace-nowrap" node="1:7899">
                    <LText className="leading-[16px]" node="1:7899">{`Chuyên cần & QR`}</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start pt-[4px] relative shrink-0 w-full" node="1:7900" name="Grade Item Cards List:margin">
                <LView className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" node="1:7901" name="Grade Item Cards List">
                  <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_4px_6px_#111c2d0f,0px_1px_1.5px_#111c2d0f] flex items-center justify-between p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full gap-[8px]" node="1:7902" name="Item 1: Quá trình & Chuyên cần">
                    <LView className="content-stretch flex gap-[8px] items-start relative  flex-[1_0_0] min-w-0" node="1:7903" name="Container">
                      <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] h-[48px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-[6px]" node="1:7904" name="Background" />
                      <LView className="content-stretch flex flex-col gap-[2px] items-start relative shrink-0" node="1:7905" name="Container">
                        <LView className="content-center flex flex-wrap gap-[6px] items-center relative shrink-0 w-full" node="1:7906" name="Container">
                          <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" node="1:7907" name="Container">
                            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:7908">
                              <LText className="leading-[22px]" node="1:7908">{`Quá trình & Chuyên cần`}</LText>
                            </LView>
                          </LView>
                          <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7909" name="Background">
                            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/chữ-trên-nền,#00201d)] tracking-[0.22px] whitespace-nowrap" node="1:7910">
                              <LText className="leading-[14px]" node="1:7910">10%</LText>
                            </LView>
                          </LView>
                        </LView>
                        <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:7911" name="Container">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] text-ellipsis whitespace-nowrap" node="1:7912">
                            <LText className="leading-[18px]" node="1:7912">Check-in QR đủ 10/10 buổi • +1đ phát biểu</LText>
                          </LView>
                        </LView>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col gap-[1.5px] items-start pb-[4.5px] relative shrink-0" node="1:7913" name="Container">
                      <LView className="content-stretch flex flex-col items-end relative shrink-0 w-full" node="1:7914" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[18px] text-[color:var(--chữ\/chính,#111c2d)] text-right tracking-[-0.18px] whitespace-nowrap" node="1:7915">
                          <LText className="leading-[24px]" node="1:7915">10,0</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex gap-[1.99px] items-center relative shrink-0" node="1:7916" name="Paragraph">
                        <LView className="relative shrink-0 size-[10.833px]" node="1:7917" name="Icon">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["6eab6de8c579fbca.svg"]} />
                        </LView>
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] text-right tracking-[0.22px] whitespace-nowrap" node="1:7918">
                          <LText className="leading-[14px]" node="1:7918">Đã chốt</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_4px_6px_#111c2d0f,0px_1px_1.5px_#111c2d0f] flex items-center justify-between p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full gap-[8px]" node="1:7919" name="Item 2: Thực hành Lab & Quiz">
                    <LView className="content-stretch flex gap-[8px] items-start relative  flex-[1_0_0] min-w-0" node="1:7920" name="Container">
                      <LView className="bg-[var(--chính\/mặc-định,#004cdc)] h-[48px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-[6px]" node="1:7921" name="Background" />
                      <LView className="content-stretch flex flex-col gap-[2px] items-start relative shrink-0" node="1:7922" name="Container">
                        <LView className="content-center flex flex-wrap gap-[6px] items-center relative shrink-0 w-full" node="1:7923" name="Container">
                          <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" node="1:7924" name="Container">
                            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:7925">
                              <LText className="leading-[22px]" node="1:7925">{`Bài tập Lab & Quiz tuần`}</LText>
                            </LView>
                          </LView>
                          <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7926" name="Background">
                            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/chữ-trên-nền-chọn,#00164e)] tracking-[0.22px] whitespace-nowrap" node="1:7927">
                              <LText className="leading-[14px]" node="1:7927">20%</LText>
                            </LView>
                          </LView>
                        </LView>
                        <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:7928" name="Container">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] text-ellipsis whitespace-nowrap" node="1:7929">
                            <LText className="leading-[18px]" node="1:7929">Hoàn thành 5/5 Lab Flutter • Điểm Quiz TB 9,2</LText>
                          </LView>
                        </LView>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col gap-[1.5px] items-start pb-[4.5px] relative shrink-0" node="1:7930" name="Container">
                      <LView className="content-stretch flex flex-col items-end relative shrink-0 w-full" node="1:7931" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[18px] text-[color:var(--chữ\/chính,#111c2d)] text-right tracking-[-0.18px] whitespace-nowrap" node="1:7932">
                          <LText className="leading-[24px]" node="1:7932">9,0</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex gap-[1.99px] items-center relative shrink-0" node="1:7933" name="Paragraph">
                        <LView className="relative shrink-0 size-[10.833px]" node="1:7934" name="Icon">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["6eab6de8c579fbca.svg"]} />
                        </LView>
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] text-right tracking-[0.22px] whitespace-nowrap" node="1:7935">
                          <LText className="leading-[14px]" node="1:7935">Đã chốt</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_4px_6px_#111c2d0f,0px_1px_1.5px_#111c2d0f] flex items-center justify-between p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full gap-[8px]" node="1:7936" name="Item 3: Đồ án Giữa k">
                    <LView className="content-stretch flex gap-[8px] items-start relative  flex-[1_0_0] min-w-0" node="1:7937" name="Container">
                      <LView className="bg-[var(--ai\/mặc-định,#712ae2)] h-[48px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-[6px]" node="1:7938" name="Background" />
                      <LView className="content-stretch flex flex-col gap-[2px] items-start relative shrink-0" node="1:7939" name="Container">
                        <LView className="content-stretch flex flex-col gap-[6px] items-start justify-center relative shrink-0 w-full" node="1:7940" name="Container">
                          <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" node="1:7941" name="Container">
                            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:7942">
                              <LText className="leading-[22px]" node="1:7942">Đồ án Giữa kỳ (App BLoC)</LText>
                            </LView>
                          </LView>
                          <LView className="bg-[var(--ai\/nền,#eaddff)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7943" name="Background">
                            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] tracking-[0.22px] whitespace-nowrap" node="1:7944">
                              <LText className="leading-[14px]" node="1:7944">30%</LText>
                            </LView>
                          </LView>
                        </LView>
                        <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="1:7945" name="Container">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] text-ellipsis whitespace-nowrap" node="1:7946">
                            <LText className="leading-[18px]" node="1:7946">Clean Architecture tốt • UI mobile chuẩn UX</LText>
                          </LView>
                        </LView>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col gap-[1.5px] items-start pb-[4.5px] relative shrink-0" node="1:7947" name="Container">
                      <LView className="content-stretch flex flex-col items-end relative shrink-0 w-full" node="1:7948" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[18px] text-[color:var(--chữ\/chính,#111c2d)] text-right tracking-[-0.18px] whitespace-nowrap" node="1:7949">
                          <LText className="leading-[24px]" node="1:7949">9,2</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex gap-[1.99px] items-center relative shrink-0" node="1:7950" name="Paragraph">
                        <LView className="relative shrink-0 size-[10.833px]" node="1:7951" name="Icon">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["6eab6de8c579fbca.svg"]} />
                        </LView>
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] text-right tracking-[0.22px] whitespace-nowrap" node="1:7952">
                          <LText className="leading-[14px]" node="1:7952">Đã chốt</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex items-center justify-between p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:7953" name="Item 4: Cuối kỳ (Pending)">
                    <LView className="content-stretch flex gap-[8px] items-start relative shrink-0" node="1:7954" name="Container">
                      <LView className="bg-[var(--viền\/trang-trí,#c3c6d7)] h-[48px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-[6px]" node="1:7955" name="Background" />
                      <LView className="content-stretch flex flex-col gap-[2px] items-start relative shrink-0" node="1:7956" name="Container">
                        <LView className="content-center flex flex-wrap gap-[6px] items-center relative shrink-0 w-full" node="1:7957" name="Container">
                          <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" node="1:7958" name="Container">
                            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:7959">
                              <LText className="leading-[22px]" node="1:7959">Thi Cuối kỳ / Vấn đáp</LText>
                            </LView>
                          </LView>
                          <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:7960" name="Background">
                            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:7961">
                              <LText className="leading-[14px]" node="1:7961">40%</LText>
                            </LView>
                          </LView>
                        </LView>
                        <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:7962" name="Container">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[#434655] text-[13px] whitespace-nowrap" node="1:7963">
                            <LText node="1:7963">
                              <LText className="leading-[18px]">{`Dự kiến 18/12/2026 • `}</LText>
                              <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:Medium'] leading-[18px] not-italic text-[#ba1a1a]">Còn 32 ngày</LText>
                            </LText>
                          </LView>
                        </LView>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7964" name="Container">
                      <LView className="content-stretch flex flex-col items-end relative shrink-0 w-full" node="1:7965" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] text-right tracking-[0.22px] whitespace-nowrap" node="1:7966">
                          <LText className="leading-[14px]" node="1:7966">Cần để đạt A:</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-end relative shrink-0 w-full" node="1:7967" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chính\/mặc-định,#004cdc)] text-right whitespace-nowrap" node="1:7968">
                          <LText className="leading-[22px]" node="1:7968">≥ 8,2</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex flex-col items-start pt-[20px] relative shrink-0 w-full" node="1:7969" name="Section - 4. Khối Mastery Tracker: Mức độ thành thạo kiến thức:margin">
            <LView className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" node="1:7970" name="Section - 4. Khối Mastery Tracker: Mức độ thành thạo kiến thức">
              <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:7971" name="Container">
                <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:7972" name="Container">
                  <LView className="h-[16.667px] relative shrink-0 w-[15.843px]" node="1:7973" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["863b6b3ae5bd138d.svg"]} />
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pr-[18.11px] relative shrink-0" node="1:7975" name="Heading 2">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[18px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[-0.18px] whitespace-nowrap" node="1:7976">
                      <LText className="leading-[24px] mb-0" node="1:7976">Phân tích độ thấu hiểu học</LText>
                      <LText className="leading-[24px]" node="1:7976">phần</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start pr-[18.74px] relative shrink-0" node="1:7977" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.22px] whitespace-nowrap" node="1:7978">
                    <LText className="leading-[14px] mb-0" node="1:7978">Tổng quan</LText>
                    <LText className="leading-[14px]" node="1:7978">83%</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col gap-[12px] items-start p-[16px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:7979" name="Background+Shadow">
                <LView className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" node="1:7980" name="Skill 1">
                  <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:7981" name="Container">
                    <LView className="content-stretch flex flex-col items-start pr-[37.97px] relative shrink-0" node="1:7982" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Medium'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:7983">
                        <LText className="leading-[18px] mb-0" node="1:7983">{`Flutter UI & State Management`}</LText>
                        <LText className="leading-[18px]" node="1:7983">(BLoC)</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start pr-[28.2px] relative shrink-0" node="1:7984" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.12px] whitespace-nowrap" node="1:7985">
                        <LText className="leading-[16px] mb-0" node="1:7985">94% • Rất</LText>
                        <LText className="leading-[16px]" node="1:7985">vững</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] h-[8px] overflow-clip relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-full" node="1:7986" name="Background">
                    <LView className="absolute bg-[var(--hoàn-thành\/mặc-định,#00675e)] inset-[0_6%_0_0] rounded-[var(--bo-góc\/tròn,9999px)]" node="1:7987" name="Background" />
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" node="1:7988" name="Skill 2">
                  <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:7989" name="Container">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7990" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Medium'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:7991">
                        <LText className="leading-[18px]" node="1:7991">{`REST API & Data Serialization`}</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7992" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.12px] whitespace-nowrap" node="1:7993">
                        <LText className="leading-[16px]" node="1:7993">88% • Thành thạo</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] h-[8px] overflow-clip relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-full" node="1:7994" name="Background">
                    <LView className="absolute bg-[var(--chính\/mặc-định,#004cdc)] inset-[0_12%_0_0] rounded-[var(--bo-góc\/tròn,9999px)]" node="1:7995" name="Background" />
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" node="1:7996" name="Skill 3 (Cần ôn thêm)">
                  <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:7997" name="Container">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:7998" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Medium'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:7999">
                        <LText className="leading-[18px]" node="1:7999">{`Local Database (SQLite & Hive)`}</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8000" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--ai\/mặc-định,#712ae2)] tracking-[0.12px] whitespace-nowrap" node="1:8001">
                        <LText className="leading-[16px]" node="1:8001">72% • Cần củng cố</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] h-[8px] overflow-clip relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-full" node="1:8002" name="Background">
                    <LView className="absolute bg-[var(--ai\/mặc-định,#712ae2)] inset-[0_28%_0_0] rounded-[var(--bo-góc\/tròn,9999px)]" node="1:8003" name="Background" />
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" node="1:8004" name="Skill 4">
                  <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:8005" name="Container">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8006" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Medium'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:8007">
                        <LText className="leading-[18px]" node="1:8007">{`Unit Test & Clean Architecture`}</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8008" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.12px] whitespace-nowrap" node="1:8009">
                        <LText className="leading-[16px]" node="1:8009">80% • Khá</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] h-[8px] overflow-clip relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-full" node="1:8010" name="Background">
                    <LView className="absolute bg-[var(--chính\/mặc-định,#004cdc)] inset-[0_20%_0_0] opacity-70 rounded-[var(--bo-góc\/tròn,9999px)]" node="1:8011" name="Overlay" />
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start pt-[6px] relative shrink-0 w-full" node="1:8012" name="AI Actionable Suggestion Card inside Mastery:margin">
                  <LView className="content-stretch flex items-center justify-between p-[8px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-full" node="1:8013" name="AI Actionable Suggestion Card inside Mastery">
                    <LView className="absolute bg-[var(--ai\/nền,#eaddff)] inset-0 opacity-30 rounded-[var(--bo-góc\/8,8px)]" node="52:6895" name="Nền" />
                    <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:8014" name="Container">
                      <LView className="h-[16.5px] relative shrink-0 w-[16.875px]" node="1:8015" name="Container">
                        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["8a1deb3782081c76.svg"]} />
                      </LView>
                      <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-[175.28px]" node="1:8017" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[#434655] text-[13px] whitespace-nowrap" node="1:8018">
                          <LText node="1:8018">
                            <LText className="leading-[18px]">{`Nên luyện Quiz `}</LText>
                            <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[18px] not-italic text-[#111c2d]">SQLite Migration</LText>
                          </LText>
                        </LView>
                      </LView>
                    </LView>
                    <LView className="bg-[var(--ai\/mặc-định,#712ae2)] content-stretch flex flex-col items-center justify-center px-[12px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8019" name="Button" action={true} label="Luyện ngay →">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] font-semibold justify-center leading-[0] relative shrink-0 text-[11px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8020" style={{
                      fontVariationSettings: '"CTGR" 0, "wdth" 100'
                    }}>
                        <LText className="leading-[14px]" node="1:8020">Luyện ngay →</LText>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex flex-col items-start pt-[20px] relative shrink-0 w-full" node="1:8021" name="Section - 5. Phổ điểm lớp & Thứ hạng (Class Benchmark):margin">
            <LView className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" node="1:8022" name="Section - 5. Phổ điểm lớp & Thứ hạng (Class Benchmark)">
              <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:8023" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8024" name="Heading 2">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[18px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[-0.18px] whitespace-nowrap" node="1:8025">
                    <LText className="leading-[24px]" node="1:8025">So sánh phổ điểm lớp IT008.P11</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8026" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:8027">
                    <LText className="leading-[14px]" node="1:8027">Sĩ số: 65 SV</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col gap-[12px] items-start p-[16px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:8028" name="Background+Shadow">
                <LView className="content-stretch flex gap-[12px] h-[112px] items-end pt-[8px] px-[16px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-full" node="1:8029" name="Benchmark Mini Chart">
                  <LView className="absolute bg-[var(--nền\/phụ-1,#f0f3ff)] inset-0 opacity-50 rounded-[var(--bo-góc\/8,8px)]" node="52:6894" name="Nền" />
                  <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] h-full items-center justify-end min-w-px relative" node="1:8030" name="Col 1: Average">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8031" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8032">
                        <LText className="leading-[14px]" node="1:8032">7,6</LText>
                      </LView>
                    </LView>
                    <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] h-[62.39px] max-w-[48px] relative rounded-tl-[8px] rounded-tr-[8px] shrink-0 w-[48px]" node="1:8033" name="Background" />
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8034" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8035">
                        <LText className="leading-[14px]" node="1:8035">TB Lớp</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] h-full items-center justify-end min-w-px relative" node="1:8036" name="Col 2: You (Highlighted)">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8037" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.12px] whitespace-nowrap" node="1:8038">
                        <LText className="leading-[16px]" node="1:8038">9,1</LText>
                      </LView>
                    </LView>
                    <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-[1_0_0] items-start justify-center max-w-[48px] min-h-px pt-[4px] relative rounded-tl-[8px] rounded-tr-[8px] w-[48px]" node="1:8039" name="Background+Shadow">
                      <LView className="bg-[var(--nền\/thẻ,white)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[8px]" node="1:8040" name="Background" />
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8041" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.12px] whitespace-nowrap" node="1:8042">
                        <LText className="leading-[16px]" node="1:8042">Bạn</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] h-full items-center justify-end min-w-px relative" node="1:8043" name="Col 3: Top 10">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8044" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.22px] whitespace-nowrap" node="1:8045">
                        <LText className="leading-[14px]" node="1:8045">9,3</LText>
                      </LView>
                    </LView>
                    <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] flex-[1_0_0] max-w-[48px] min-h-px relative rounded-tl-[8px] rounded-tr-[8px] w-[48px]" node="1:8046" name="Background" />
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8047" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8048">
                        <LText className="leading-[14px]" node="1:8048">Top 10%</LText>
                      </LView>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex items-center justify-between p-[12px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 w-full" node="1:8049" name="Rank Summary Pill Badge">
                  <LView className="content-stretch flex gap-[8px] items-center relative shrink-0" node="1:8050" name="Container">
                    <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex h-[32px] items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-[27.23px]" node="1:8051" name="Background">
                      <LView className="h-[13.5px] relative shrink-0 w-[15px]" node="1:8052" name="Container">
                        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["a1a34087006ae72f.svg"]} />
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8054" name="Container">
                      <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8055" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] whitespace-nowrap" node="1:8056">
                          <LText className="leading-[16px]" node="1:8056">Thứ hạng hiện tại: Hạng 6 / 65</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8057" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:8058">
                          <LText className="leading-[18px] mb-0" node="1:8058">Nằm trong nhóm có cơ hội đạt học</LText>
                          <LText className="leading-[18px]" node="1:8058">bổng môn</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="h-[12px] relative shrink-0 w-[7.4px]" node="1:8059" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["177a95f6baa5beab.svg"]} />
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
        </LView>
      </LView><LView className=" backdrop-blur-[12px]  content-stretch drop-shadow-[0px_-4px_10px_#0000000f] flex gap-[8px] items-center  max-w-[448px] pb-[28px] pt-[12px] px-[16px]  relative w-full mt-[16px]" node="1:8061" name="6. Floating Action Dock cố định phía dưới">
        <LView className="absolute bg-[var(--nền\/thẻ,white)] inset-0 opacity-90" node="52:6893" name="Nền" />
        <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[48px]" node="1:8062" name="Button - Tải báo cáo điểm chi tiết" action={true} label="">
          <LView className="relative shrink-0 size-[14.667px]" node="1:8063" name="Container">
            <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["7fd50356c8a177f5.svg"]} />
          </LView>
        </LView>
        <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex flex-[1_0_0] gap-[8px] h-[48px] items-center justify-center min-w-px relative rounded-[var(--bo-góc\/tròn,9999px)]" node="1:8065" name="Button - Primary Action: Generate Study Plan" action={true} label="Tạo lộ trình ôn chạm mốc A">
          <LView className="-translate-y-1/2 absolute h-[48px] left-0 right-0 rounded-[var(--bo-góc\/tròn,9999px)] shadow-[0px_4px_6px_-1px_#0000001a,0px_2px_4px_-2px_#0000001a] top-1/2" node="1:8066" name="Button - Primary Action: Generate Study Plan:shadow" />
          <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:8067" name="Container">
            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center whitespace-nowrap" node="1:8068">
              <LText className="leading-[22px]" node="1:8068">Tạo lộ trình ôn chạm mốc A</LText>
            </LView>
          </LView>
          <LView className="h-[16.725px] relative shrink-0 w-[16.706px]" node="1:8069" name="Container">
            <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["91380bb59afdc50a.svg"]} />
          </LView>
        </LView>
      </LView></LView>;
}
function LearningFrame_1_8086() {
  return <LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start relative  w-full pb-[20px]" node="1:8086" name="22. Kết quả Quiz & Phân tích đáp án sai"><LView className=" backdrop-blur-[24px] content-stretch drop-shadow-[0px_1px_4px_#0000000a] flex flex-col items-start    relative w-full" node="1:8416" name="Header">
        <LView className="absolute bg-[var(--nền\/màn,#f9f9ff)] inset-0 opacity-80" node="52:6910" name="Nền" />
        <LView className="content-stretch flex gap-[8px] h-[64px] items-center px-[16px] relative shrink-0 w-full" node="1:8417" name="Container">
          <LView className="content-stretch flex flex-[1_0_0] gap-[6px] items-center min-w-px relative" node="1:8418" name="Container">
            <LView className="content-stretch flex h-[44px] items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-[37.33px]" node="1:8419" name="Button - Quay lại danh sách quiz" action={true} label="">
              <LView className="relative shrink-0 size-[16px]" node="1:8420" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["74d41173b4d0d732.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col items-start overflow-clip pr-[5.75px] relative shrink-0" node="1:8422" name="Heading 1">
              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] text-ellipsis whitespace-nowrap" node="1:8423">
                <LText className="leading-[22px]" node="1:8423">Kết quả quiz</LText>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:8424" name="Container">
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:8425" name="Button - Chia sẻ kết quả" action={true} label="">
              <LView className="h-[18.333px] relative shrink-0 w-[16.5px]" node="1:8426" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["19c1e84b768c8ca9.svg"]} />
              </LView>
            </LView>
            <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[32px]" node="1:8428" name="Background">
              <LView className="relative shrink-0 size-[12px]" node="1:8429" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2bb1ac0568df24a4.svg"]} />
              </LView>
            </LView>
          </LView>
        </LView>
      </LView><LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start min-h-[780px]  relative shrink-0 w-full" node="1:8087" name="Main">
        <LView className="flex flex-col w-full px-[16px]" node="1:8088" name="Container"><LView className=" content-stretch flex flex-col items-start  pb-[12px] pt-[8px]   relative w-full" node="1:8089" name="Section 1: Course & Metadata Header:margin">
            <LView className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" node="1:8090" name="Section 1: Course & Metadata Header">
              <LView className="content-center flex flex-wrap gap-[6px] items-center relative shrink-0 w-full" node="1:8091" name="Container">
                <LView className="content-stretch flex gap-[4px] items-center px-[10px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8092" name="Overlay">
                  <LView className="absolute bg-[var(--chính\/mặc-định,#004cdc)] inset-0 opacity-10 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6916" name="Nền" />
                  <LView className="h-[10px] relative shrink-0 w-[12.5px]" node="1:8093" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["548a6d77d869eb1e.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.12px] whitespace-nowrap" node="1:8095">
                    <LText className="leading-[16px]" node="1:8095">IT008 • Lập trình Thiết bị Di động</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex items-center px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8096" name="Background">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8097">
                    <LText className="leading-[14px]" node="1:8097">UIT • K18</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8098" name="Heading 2">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[18px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[-0.45px] w-full" node="1:8099">
                  <LText className="leading-[24px] mb-0" node="1:8099">{`Quiz Ôn tập Chương 4: BLoC Pattern &`}</LText>
                  <LText className="leading-[24px]" node="1:8099">State Management</LText>
                </LView>
              </LView>
              <LView className="flex flex-wrap gap-[8px] items-center w-full" node="1:8100" name="Container">
                <LView className="  content-stretch flex gap-[4px] items-center   relative" node="1:8101" name="Container">
                  <LView className="relative shrink-0 size-[13.333px]" node="1:8102" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["b178c54246018194.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:8104">
                    <LText className="leading-[18px]" node="1:8104">15:42 hôm nay</LText>
                  </LView>
                </LView>
                <LView className="  bg-[var(--viền\/trang-trí,#c3c6d7)]  rounded-[var(--bo-góc\/tròn,9999px)] size-[4px]  relative" node="1:8105" name="Background" />
                <LView className="  content-stretch flex gap-[4px] items-center   relative" node="1:8106" name="Container">
                  <LView className="h-[14px] relative shrink-0 w-[12px]" node="1:8107" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["38398c8a59905669.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:8109">
                    <LText className="leading-[18px]" node="1:8109">07:15 / 15:00</LText>
                  </LView>
                </LView>
                <LView className="  bg-[var(--viền\/trang-trí,#c3c6d7)]  rounded-[var(--bo-góc\/tròn,9999px)] size-[4px]  relative" node="1:8110" name="Background" />
                <LView className="  content-stretch flex gap-[4px] items-center   relative w-full" node="1:8111" name="Container">
                  <LView className="relative shrink-0 size-[13.333px]" node="1:8112" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["47f653ebe1135d57.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.12px] whitespace-nowrap" node="1:8114">
                    <LText className="leading-[16px]" node="1:8114">8/10 câu đúng</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView><LView className=" content-stretch flex flex-col items-start  pb-[16px]   relative w-full" node="1:8131" name="Section 2: Score Hero Card:margin">
            <LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex flex-col gap-[12px] items-start overflow-clip p-[16px] relative rounded-[var(--bo-góc\/22,22px)] shadow-[0px_4px_24px_-4px_#2b66ff14] shrink-0 w-full" node="1:8132" name="Section 2: Score Hero Card">
              <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:8133" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8134" name="Score Data & Ranking">
                  <LView className="content-stretch flex flex-col items-start pb-[6px] relative shrink-0" node="1:8135" name="Margin">
                    <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex gap-[6px] items-center px-[10px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8136" name="Background">
                      <LView className="h-[12.25px] relative shrink-0 w-[12.833px]" node="1:8137" name="Container">
                        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["b7cf13344f4328e2.svg"]} />
                      </LView>
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.22px] whitespace-nowrap" node="1:8139">
                        <LText className="leading-[14px]" node="1:8139">Hạng Giỏi • Đạt chuẩn đầu ra</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="[word-break:break-word] content-stretch flex gap-[6px] items-baseline leading-[0] not-italic relative shrink-0 w-full whitespace-nowrap" node="1:8140" name="Paragraph">
                    <LView className="flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center relative shrink-0 text-[30px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[-0.75px]" node="1:8141">
                      <LText className="leading-[38px]" node="1:8141">8,0</LText>
                    </LView>
                    <LView className="flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center relative shrink-0 text-[16px] text-[color:var(--chữ\/mờ,#686b7c)]" node="1:8142">
                      <LText className="leading-[22px]" node="1:8142">/ 10</LText>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:8143" name="Margin">
                    <LView className="[word-break:break-word] content-stretch flex items-end leading-[0] not-italic relative shrink-0 w-full whitespace-nowrap" node="1:8144" name="Paragraph">
                      <LView className="flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)]" node="1:8145">
                        <LText className="leading-[18px]" node="1:8145">{`Độ chính xác cao: `}</LText>
                      </LView>
                      <LView className="flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px]" node="1:8146">
                        <LText className="leading-[16px]" node="1:8146">80%</LText>
                      </LView>
                      <LView className="flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)]" node="1:8147">
                        <LText className="leading-[18px]" node="1:8147">{` toàn bộ đề`}</LText>
                      </LView>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex items-center justify-center relative shrink-0 size-[96px]" node="1:8148" name="Circular Radial Progress (80%)">
                  <LView className="flex flex-[1_0_0] h-[96px] items-center justify-center min-w-px relative" node="1:8149">
                    <LView className="-rotate-90 flex-none h-[100cqw]">
                      <LView className="h-full overflow-clip relative w-[96px]" name="SVG">
                        <LView className="absolute inset-[10%]" node="1:8150" name="Vector">
                          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["5004e44661ff34da.svg"]} />
                        </LView>
                        <LView className="absolute inset-[10%]" node="1:8151" name="Vector">
                          <LView className="absolute inset-[-5.31%]">
                            <LImage alt="" className="block max-w-none size-full" src={learningMoreAssets["16e74cc5de52adeb.svg"]} />
                          </LView>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="absolute content-stretch flex flex-col items-center justify-center left-[14.86px] top-[30px]" node="1:8152" name="Container">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8153" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chính\/mặc-định,#004cdc)] whitespace-nowrap" node="1:8154">
                        <LText className="leading-[22px]" node="1:8154">80%</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8155" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/mờ,#686b7c)] tracking-[0.22px] uppercase whitespace-nowrap" node="1:8156">
                        <LText className="leading-[14px]" node="1:8156">ACCURACY</LText>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex gap-[6px] items-start justify-center pb-[8px] pt-[12px] px-[8px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:8157" name="3 Quick KPI Columns">
                <LView className="absolute bg-[var(--nền\/phụ-1,#f0f3ff)] inset-0 opacity-70 rounded-[var(--bo-góc\/12,12px)]" node="52:6917" name="Nền" />
                <LView className="content-stretch flex flex-[1_0_0] flex-col items-center min-w-px relative" node="1:8158" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8159">
                    <LText className="leading-[14px]" node="1:8159">Số câu đúng</LText>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0" node="1:8160" name="Margin">
                    <LView className="content-stretch flex gap-[4px] items-center relative shrink-0" node="1:8161" name="Container">
                      <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[8px]" node="1:8162" name="Background" />
                      <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:8163" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] text-center whitespace-nowrap" node="1:8164">
                          <LText className="leading-[22px]" node="1:8164">8</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-[1_0_0] flex-col items-center min-w-px relative" node="1:8165" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8166">
                    <LText className="leading-[14px]" node="1:8166">Số câu sai</LText>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0" node="1:8167" name="Margin">
                    <LView className="content-stretch flex gap-[4px] items-center relative shrink-0" node="1:8168" name="Container">
                      <LView className="bg-[var(--lỗi\/mặc-định,#ba1a1a)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[8px]" node="1:8169" name="Background" />
                      <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:8170" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--lỗi\/mặc-định,#ba1a1a)] text-center whitespace-nowrap" node="1:8171">
                          <LText className="leading-[22px]" node="1:8171">2</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-[1_0_0] flex-col items-center min-w-px relative" node="1:8172" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8173">
                    <LText className="leading-[14px]" node="1:8173">Tốc độ TB</LText>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0" node="1:8174" name="Margin">
                    <LView className="content-stretch flex gap-[4px] items-center relative shrink-0" node="1:8175" name="Container">
                      <LView className="h-[12.5px] relative shrink-0 w-[10px]" node="1:8176" name="Container">
                        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["9bdeaa3831fb289a.svg"]} />
                      </LView>
                      <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:8178" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] text-center whitespace-nowrap" node="1:8179">
                          <LText className="leading-[22px]" node="1:8179">43s</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col gap-[6px] items-start justify-center pt-[6px] relative shrink-0 w-full" node="1:8180" name="XP & Gamification Badges">
                <LView className="bg-[var(--ai\/nền,#eaddff)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[6px] items-center px-[12px] py-[6px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8181" name="Background+Shadow">
                  <LView className="h-[13.333px] relative shrink-0 w-[6.667px]" node="1:8182" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["036ca815c45e9462.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] tracking-[0.12px] whitespace-nowrap" node="1:8184">
                    <LText className="leading-[16px]" node="1:8184">+40 Điểm Rèn Luyện XP</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--lỗi\/nền,#ffdad6)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[6px] items-center px-[12px] py-[6px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8185" name="Background+Shadow">
                  <LView className="h-[12px] relative shrink-0 w-[10.667px]" node="1:8186" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["c335dea5f768df26.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)] tracking-[0.12px] whitespace-nowrap" node="1:8188">
                    <LText className="leading-[16px]" node="1:8188">Chuỗi 5 ngày Quiz</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView><LView className=" content-stretch flex flex-col items-start  pb-[16px]   relative w-full" node="1:8189" name="Section 3: UniBot Mascot & AI Diagnosis Feedback:margin">
            <LView className="content-stretch flex flex-col gap-[12px] items-start p-[16px] relative rounded-[var(--bo-góc\/16,16px)] shadow-[0px_1px_2px_0px_#0000000d] shrink-0 w-full" node="1:8190" style={{
            backgroundImage: "linear-gradient(137.3409031427139deg, rgba(222, 232, 255, 0.9) 0%, rgb(240, 243, 255) 50%, rgb(255, 255, 255) 100%)"
          }} name="Section 3: UniBot Mascot & AI Diagnosis Feedback">
              <LView className="content-stretch flex gap-[12px] items-start relative shrink-0 w-full" node="1:8191" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8192" name="3D Mascot Avatar Token">
                  <LView className="content-stretch flex items-center justify-center p-[4px] pointer-events-none relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[56px]" node="1:8193" name="Overlay+Shadow">
                    <LView className="absolute inset-0 opacity-15 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6919" name="Nền">
                      <LView aria-hidden className="absolute bg-[var(--chính\/mặc-định,#004cdc)] inset-0 rounded-[var(--bo-góc\/tròn,9999px)]" />
                      <LView className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_2px_4px_0px_#0000000d]" />
                    </LView>
                    <LView className="flex-[1_0_0] h-full min-w-px relative rounded-[var(--bo-góc\/tròn,9999px)] shadow-[0px_2px_4px_0px_#0000000f,0px_4px_6px_0px_#00000012]" node="1:8194" name="AB6AXuAwudVmbXeXBbALh2w-U8nNle5NG0hI91f6RZSMFIFIJu6CAeIDfhzbcHiG-aBKcY5RLxJHrwo4J0yl2jHey3H-gP816J9DvyNMybZBhdMuJ7lAfbivwI2jY6lzRm8-cvj4JsNP2DdU5N6Vw6phxbN6gQiFQ3xhFSjyA60ysKIBY-4KJ8fSHkSkbHbhCplsXKFFo0qxbZ_xcSfaflf_WO8C775vDLkExZGgP4ZAeQ">
                      <LView className="absolute inset-0 overflow-hidden rounded-[var(--bo-góc\/tròn,9999px)]">
                        <LImage alt="" className="absolute h-[54.49%] left-0 max-w-none top-[22.75%] w-full" src={learningMoreAssets["d74f267ff85dd8e5.png"]} />
                      </LView>
                      <LView className="absolute inset-0 rounded-[inherit] shadow-[inset_0px_2px_4px_0px_#0000000d]" />
                    </LView>
                  </LView>
                  <LView className="absolute bg-[var(--chính\/mặc-định,#004cdc)] bottom-[-4px] content-stretch flex items-center justify-center right-[-4px] rounded-[var(--bo-góc\/tròn,9999px)] size-[20px]" node="1:8195" name="Background">
                    <LView className="absolute bottom-0 right-0 rounded-[var(--bo-góc\/tròn,9999px)] shadow-[0px_1px_3px_0px_#0000001a,0px_1px_2px_-1px_#0000001a] size-[20px]" node="1:8196" name="Overlay+Shadow" />
                    <LView className="h-[10.292px] relative shrink-0 w-[11.917px]" node="1:8197" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2f8ccf1f81a0e9f2.svg"]} />
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start relative  flex-[1_0_0] min-w-0" node="1:8199" name="Container">
                  <LView className="content-stretch flex gap-[8px] items-center relative shrink-0 w-full" node="1:8200" name="Container">
                    <LView className="content-stretch flex flex-col items-start pr-[41.81px] relative shrink-0" node="1:8201" name="Heading 3">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:8202">
                        <LText className="leading-[22px] mb-0" node="1:8202">UniBot AI Chẩn</LText>
                        <LText className="leading-[22px]" node="1:8202">đoán</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start pl-[8px] pr-[40.31px] py-[2px] relative rounded-[var(--bo-góc\/8,8px)] shrink-0" node="1:8203" name="Overlay">
                      <LView className="absolute bg-[var(--chính\/mặc-định,#004cdc)] inset-0 opacity-10 rounded-[var(--bo-góc\/8,8px)]" node="52:6918" name="Nền" />
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:8204">
                        <LText className="leading-[14px] mb-0" node="1:8204">BLoC</LText>
                        <LText className="leading-[14px]" node="1:8204">Master</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[4px] relative shrink-0 w-full" node="1:8205" name="Margin">
                    <LText className=" relative shrink-0 w-full leading-[21px]" node="1:8206" name="Container"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px]" node="1:8206">{`Xuất sắc! Bạn nắm chắc `} </LText><LText className="[word-break:break-word]  font-['Be_Vietnam_Pro:Bold']  leading-[0]  not-italic text-[13px] text-[color:var(--chính\/mặc-định,#004cdc)]   whitespace-nowrap leading-[21px]" node="1:8208" name="Strong"><LText className="       leading-[21.13px]" node="1:8208">80% kiến thức </LText><LText className="       leading-[21.13px]" node="1:8208">cốt lõi </LText> </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px]" node="1:8206">{` về luồng `} </LText><LText className=" bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch    px-[4px] py-px rounded-[var(--bo-góc\/8,8px)]  [word-break:break-word]   font-['Roboto_Mono:Regular'] font-normal  leading-[0]  shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap leading-[16px]" node="1:8206">Event → State </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px]" node="1:8206">{` và`} </LText><LText className=" bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch    px-[4px] py-px rounded-[var(--bo-góc\/8,8px)]  [word-break:break-word]   font-['Roboto_Mono:Regular'] font-normal  leading-[0]  shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap leading-[16px]" node="1:8206">BlocProvider </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px]" node="1:8206">. </LText></LText>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pt-[6px] relative shrink-0 w-full" node="1:8218" name="Margin">
                    <LText className=" relative shrink-0 w-full leading-[21px]" node="1:8219" name="Container"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[#434655] text-[13px]  whitespace-nowrap leading-[21.13px] mb-0" node="1:8219">Điểm cần củng cố: Tối ưu re-render với </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[#434655] text-[13px]  whitespace-nowrap " node="1:8219">
                          <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:Bold'] leading-[21.13px] not-italic text-[#ba1a1a]">buildWhen</LText>
                          <LText className="leading-[21.13px]">{` trong `}</LText>
                         </LText><LText className=" bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch    px-[4px] py-px rounded-[var(--bo-góc\/8,8px)]  [word-break:break-word]   font-['Roboto_Mono:Regular'] font-normal  leading-[0]  shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap leading-[16px]" node="1:8219">BlocBuilder </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[21.13px]" node="1:8219">{` và cơ`} </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[#434655] text-[13px]  whitespace-nowrap mb-0" node="1:8219">
                          <LText className="leading-[21.13px]">{`chế giải phóng `}</LText>
                          <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:Bold'] leading-[21.13px] not-italic text-[#ba1a1a]">close()</LText>
                          <LText className="leading-[21.13px]">{` để chống rò rỉ bộ`}</LText>
                         </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[#434655] text-[13px]  whitespace-nowrap leading-[21.13px]" node="1:8219">nhớ. </LText></LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col gap-[6px] items-start pt-[6px] relative shrink-0 w-full" node="1:8225" name="Smart AI Recommended Actions">
                <LView className="content-stretch flex gap-[8px] items-center justify-center px-[12px] py-[10px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-full" node="1:8226" name="Button" action={true} label="Tạo 2 Flashcards từ câu sai">
                  <LView className="absolute bg-[var(--ai\/nền,#eaddff)] inset-0 opacity-70 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6915" name="Nền" />
                  <LView className="h-[15px] relative shrink-0 w-[12px]" node="1:8227" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["33034ae409cf68eb.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] text-center tracking-[0.12px] whitespace-nowrap" node="1:8229">
                    <LText className="leading-[16px]" node="1:8229">Tạo 2 Flashcards từ câu sai</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[8px] items-center justify-center px-[12px] py-[10px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-full" node="1:8230" name="Button" action={true} label="Hỏi UniBot giải thích thêm">
                  <LView className="relative shrink-0 size-[15px]" node="1:8231" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["e245cbac9bc42c0d.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] text-center tracking-[0.12px] whitespace-nowrap" node="1:8233">
                    <LText className="leading-[16px]" node="1:8233">Hỏi UniBot giải thích thêm</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView><LView className=" content-stretch flex flex-col items-start  pb-[12px]   relative w-full" node="1:8115" name="Section 4: Filter Pills:margin">
            <LView className="flex gap-[8px] items-center w-full py-[4px]" node="1:8116" name="Horizontal Scroll">
              <LView className="  bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col items-center justify-center  px-[16px] py-[8px] rounded-[var(--bo-góc\/tròn,9999px)]  relative" node="1:8117" name="Button" action={true} label="Tất cả (10)">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.12px] whitespace-nowrap" node="1:8118">
                  <LText className="leading-[16px]" node="1:8118">Tất cả (10)</LText>
                </LView>
              </LView>
              <LView className="  bg-[var(--lỗi\/mặc-định,#ba1a1a)] content-stretch drop-shadow-[0px_1px_1px_#ba1a1a40] flex gap-[6px] items-center  px-[16px] py-[8px] rounded-[var(--bo-góc\/tròn,9999px)]  relative" node="1:8119" name="Button" action={true} label="Câu sai (2)">
                <LView className="relative shrink-0 size-[13.333px]" node="1:8120" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["4002546e816ed9f6.svg"]} />
                </LView>
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.12px] whitespace-nowrap" node="1:8122">
                  <LText className="leading-[16px]" node="1:8122">Câu sai (2)</LText>
                </LView>
              </LView>
              <LView className="  bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[6px] items-center  px-[16px] py-[8px] rounded-[var(--bo-góc\/tròn,9999px)]  relative" node="1:8123" name="Button" action={true} label="Câu đúng (8)">
                <LView className="relative shrink-0 size-[13.333px]" node="1:8124" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["22fb57c3d77a6b1f.svg"]} />
                </LView>
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.12px] whitespace-nowrap" node="1:8126">
                  <LText className="leading-[16px]" node="1:8126">Câu đúng (8)</LText>
                </LView>
              </LView>
              <LView className="  bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[6px] items-center  px-[16px] py-[8px] rounded-[var(--bo-góc\/tròn,9999px)]  relative" node="1:8127" name="Button" action={true} label="Đã gắn cờ (1)">
                <LView className="h-[11.333px] relative shrink-0 w-[10px]" node="1:8128" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["8c60fe9c473d48be.svg"]} />
                </LView>
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.12px] whitespace-nowrap" node="1:8130">
                  <LText className="leading-[16px]" node="1:8130">Đã gắn cờ (1)</LText>
                </LView>
              </LView>
            </LView>
          </LView><LView className=" content-stretch flex flex-col gap-[12px] items-start    relative w-full" node="1:8234" name="Section 5: Question Review Deep Dive Cards">
            <LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex flex-col items-start overflow-clip p-[16px] relative rounded-[var(--bo-góc\/16,16px)] shadow-[0px_2px_12px_0px_#0000000a] shrink-0 w-full" node="1:8235" name="Article - Card 1: Question 4 (Incorrect - Difficult)">
              <LView className="content-stretch flex flex-col items-start pb-[8px] relative shrink-0 w-full" node="1:8236" name="Top question badge & meta:margin">
                <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:8237" name="Top question badge & meta">
                  <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:8238" name="Container">
                    <LView className="bg-[var(--lỗi\/nền,#ffdad6)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[24px]" node="1:8239" name="Background">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8240">
                        <LText className="leading-[14px]" node="1:8240">4</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8241" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] whitespace-nowrap" node="1:8242">
                        <LText className="leading-[16px]" node="1:8242">Câu 4 / 10</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8243" name="Overlay">
                      <LView className="absolute bg-[var(--lỗi\/nền,#ffdad6)] inset-[0_-0.25px_0_0] opacity-60 rounded-[var(--bo-góc\/tròn,9999px)]" node="52:6914" name="Nền" />
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)] tracking-[0.22px] whitespace-nowrap" node="1:8244">
                        <LText className="leading-[14px]" node="1:8244">Mức độ: Khó</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex gap-[2px] items-center relative shrink-0" node="1:8245" name="Container">
                    <LView className="relative shrink-0 size-[9.333px]" node="1:8246" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["63303e153faab069.svg"]} />
                    </LView>
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--lỗi\/mặc-định,#ba1a1a)] tracking-[0.22px] whitespace-nowrap" node="1:8248">
                      <LText className="leading-[14px]" node="1:8248">-1,0 điểm</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start pb-[12px] relative shrink-0 w-full" node="1:8249" name="Heading 4 - Question Prompt:margin">
                <LText className="[word-break:break-word]  leading-[0] relative shrink-0 text-[16px] w-full whitespace-nowrap leading-[21px]" node="1:8250" name="Heading 4 - Question Prompt"><LText className="    font-['Be_Vietnam_Pro:SemiBold']   not-italic text-[color:var(--chữ\/chính,#111c2d)]  leading-[22px]" node="1:8250">{`Thuộc tính nào của `} </LText><LText className="    font-['Roboto_Mono:Bold'] font-bold   text-[color:var(--chính\/mặc-định,#004cdc)]  leading-[22px]" node="1:8250">BlocBuilder </LText><LText className="    font-['Be_Vietnam_Pro:SemiBold']   not-italic text-[color:var(--chữ\/chính,#111c2d)]  leading-[22px]" node="1:8250">{` cho`} </LText><LText className="    font-['Be_Vietnam_Pro:SemiBold']   not-italic text-[color:var(--chữ\/chính,#111c2d)]  leading-[22px] mb-0" node="1:8250">phép kiểm soát điều kiện rebuild widget </LText><LText className="    font-['Be_Vietnam_Pro:SemiBold']   not-italic text-[color:var(--chữ\/chính,#111c2d)]  leading-[22px]" node="1:8250">khi nhận State mới? </LText></LText>
              </LView>
              <LView className="content-stretch flex flex-col items-start pb-[12px] relative shrink-0 w-full" node="1:8255" name="User's Answer vs Correct Answer:margin">
                <LView className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" node="1:8256" name="User's Answer vs Correct Answer">
                  <LView className="content-stretch flex gap-[8px] items-start p-[8px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:8257" name="Selected Wrong">
                    <LView className="absolute bg-[var(--lỗi\/nền,#ffdad6)] inset-0 opacity-30 rounded-[var(--bo-góc\/12,12px)]" node="52:6913" name="Nền" />
                    <LView className="h-[18.667px] relative shrink-0 w-[16.667px]" node="1:8258" name="Margin">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["5a834f4e7eae2b6b.svg"]} />
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8260" name="Container">
                      <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8261" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--lỗi\/mặc-định,#ba1a1a)] tracking-[0.12px] whitespace-nowrap" node="1:8262">
                          <LText className="leading-[16px]" node="1:8262">Lựa chọn của bạn: listenWhen</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:8263" name="Margin">
                        <LText className=" relative shrink-0 w-full leading-[21px]" node="1:8264" name="Container"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[18px]" node="1:8264">{`Sai — `} </LText><LText className=" bg-[var(--nền\/phụ-2,#e7eeff)]   rounded-[var(--bo-góc\/8,8px)]    [word-break:break-word]    font-['Roboto_Mono:Regular'] font-normal  leading-[0]  text-[12px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[16px]" node="1:8264">listenWhen </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[18px]" node="1:8264">{` chỉ thuộc `} </LText><LText className=" bg-[var(--nền\/phụ-2,#e7eeff)]   rounded-[var(--bo-góc\/8,8px)]    [word-break:break-word]    font-['Roboto_Mono:Regular'] font-normal  leading-[0]  text-[12px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[16px]" node="1:8264">BlocListener </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[18px] mb-0" node="1:8264">dùng xử lý side-effects (SnackBar, Dialog, </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[18px]" node="1:8264">Navigation). </LText></LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex gap-[8px] items-start p-[8px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:8272" name="Correct Answer">
                    <LView className="h-[18.667px] relative shrink-0 w-[16.667px]" node="1:8273" name="Margin">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["388f6e8de2943b6e.svg"]} />
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8275" name="Container">
                      <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8276" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.12px] whitespace-nowrap" node="1:8277">
                          <LText className="leading-[16px]" node="1:8277">Đáp án đúng: buildWhen</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:8278" name="Margin">
                        <LText className="[word-break:break-word]  leading-[0] relative shrink-0 text-[color:var(--chữ\/phụ,#434655)] w-full whitespace-nowrap leading-[21px]" node="1:8279" name="Container"><LText className="    font-['Be_Vietnam_Pro:Regular']   not-italic text-[13px]  leading-[18px]" node="1:8279">{`Đúng — `} </LText><LText className=" bg-[var(--nền\/phụ-2,#e7eeff)] font-['Roboto_Mono:Regular'] font-normal   rounded-[var(--bo-góc\/8,8px)] text-[12px]   leading-[21px]" node="1:8281" name="Code"><LText className="       leading-[16px]" node="1:8281">buildWhen: (previous, current) </LText><LText className="       leading-[16px]" node="1:8281">{`=> bool`} </LText> </LText><LText className="    font-['Be_Vietnam_Pro:Regular']   not-italic text-[13px]  leading-[18px]" node="1:8279">{` trả về boolean để quyết định kích`} </LText><LText className="    font-['Be_Vietnam_Pro:Regular']   not-italic text-[13px]  leading-[18px]" node="1:8279">hoạt builder. </LText></LText>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start pb-[8px] relative shrink-0 w-full" node="1:8286" name="AI Deep Dive Box:margin">
                <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-col gap-[6px] items-start p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:8287" name="AI Deep Dive Box">
                  <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:8288" name="Container">
                    <LView className="h-[14.167px] relative shrink-0 w-[13.467px]" node="1:8289" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["bde2ab1c8f8e8a2f.svg"]} />
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8291" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.12px] whitespace-nowrap" node="1:8292">
                        <LText className="leading-[16px]" node="1:8292">{`UniBot & Thầy Hải lưu ý`}</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LText className=" relative shrink-0 w-full leading-[21px]" node="1:8293" name="Container"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap mb-0" node="1:8293">
                        <LText className="leading-[21.13px]">{`Hãy phân biệt rạch ròi: `}</LText>
                        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:Bold'] leading-[21.13px] not-italic">BlocBuilder</LText>
                        <LText className="leading-[21.13px]">{` phụ trách`}</LText>
                       </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap mb-0" node="1:8293">
                        <LText className="leading-[21.13px]">{`vẽ giao diện (build UI), còn `}</LText>
                        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:Bold'] leading-[21.13px] not-italic">BlocListener</LText>
                        <LText className="leading-[21.13px]">{` lắng`}</LText>
                       </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px] mb-0" node="1:8293">nghe state 1 lần để chuyển trang hoặc báo lỗi. </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px]" node="1:8293">{`Dùng `} </LText><LText className=" bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch    px-[4px] py-px rounded-[var(--bo-góc\/8,8px)]  [word-break:break-word]   font-['Roboto_Mono:Regular'] font-normal  leading-[0]  shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] whitespace-nowrap leading-[16px]" node="1:8293">buildWhen </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px]" node="1:8293">{` ngăn widget tree re-render`} </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px]" node="1:8293">thừa thãi, tối ưu khung hình 60/120 FPS. </LText></LText>
                </LView>
              </LView>
              <LView className="content-stretch flex items-center justify-between pt-[6px] relative shrink-0 w-full" node="1:8299" name="Quick Action Utilities">
                <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex gap-[6px] items-center px-[12px] py-[6px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8300" name="Button" action={true} label="Xem Slide Trang 24">
                  <LView className="h-[10.667px] relative shrink-0 w-[14.667px]" node="1:8301" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["aecd111f1be3eb32.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8303">
                    <LText className="leading-[14px]" node="1:8303">Xem Slide Trang 24</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex gap-[6px] items-center px-[12px] py-[6px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8304" name="Button" action={true} label="Lưu sổ tay ôn thi">
                  <LView className="h-[12px] relative shrink-0 w-[10.667px]" node="1:8305" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["adea4155c3e2e1b7.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8307">
                    <LText className="leading-[14px]" node="1:8307">Lưu sổ tay ôn thi</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
            <LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex flex-col items-start overflow-clip p-[16px] relative rounded-[var(--bo-góc\/16,16px)] shadow-[0px_2px_12px_0px_#0000000a] shrink-0 w-full" node="1:8308" name="Article - Card 2: Question 7 (Incorrect - Core Lifecycle)">
              <LView className="content-stretch flex flex-col items-start pb-[8px] relative shrink-0 w-full" node="1:8309" name="Top question badge & meta:margin">
                <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:8310" name="Top question badge & meta">
                  <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:8311" name="Container">
                    <LView className="bg-[var(--lỗi\/nền,#ffdad6)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[24px]" node="1:8312" name="Background">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8313">
                        <LText className="leading-[14px]" node="1:8313">7</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8314" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] whitespace-nowrap" node="1:8315">
                        <LText className="leading-[16px]" node="1:8315">Câu 7 / 10</LText>
                      </LView>
                    </LView>
                    <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8316" name="Background">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8317">
                        <LText className="leading-[14px]" node="1:8317">Mức độ: Trung bình</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex gap-[2px] items-center relative shrink-0" node="1:8318" name="Container">
                    <LView className="relative shrink-0 size-[9.333px]" node="1:8319" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["63303e153faab069.svg"]} />
                    </LView>
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--lỗi\/mặc-định,#ba1a1a)] tracking-[0.22px] whitespace-nowrap" node="1:8321">
                      <LText className="leading-[14px]" node="1:8321">-1,0 điểm</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start pb-[12px] relative shrink-0 w-full" node="1:8322" name="Heading 4 - Question Prompt:margin">
                <LText className="[word-break:break-word]  leading-[0] relative shrink-0 text-[16px] w-full whitespace-nowrap leading-[21px]" node="1:8323" name="Heading 4 - Question Prompt"><LText className="    font-['Be_Vietnam_Pro:SemiBold']   not-italic text-[color:var(--chữ\/chính,#111c2d)]  leading-[22px]" node="1:8323">{`Khi nào cần gọi phương thức `} </LText><LText className="    font-['Roboto_Mono:Bold'] font-bold   text-[color:var(--chính\/mặc-định,#004cdc)]  leading-[22px]" node="1:8323">close() </LText><LText className="    font-['Be_Vietnam_Pro:SemiBold']   not-italic text-[color:var(--chữ\/chính,#111c2d)]  leading-[22px]" node="1:8323">của một BLoC instance? </LText></LText>
              </LView>
              <LView className="content-stretch flex flex-col items-start pb-[12px] relative shrink-0 w-full" node="1:8327" name="User's Answer vs Correct Answer:margin">
                <LView className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" node="1:8328" name="User's Answer vs Correct Answer">
                  <LView className="content-stretch flex gap-[8px] items-start p-[8px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:8329" name="Selected Wrong">
                    <LView className="absolute bg-[var(--lỗi\/nền,#ffdad6)] inset-0 opacity-30 rounded-[var(--bo-góc\/12,12px)]" node="52:6912" name="Nền" />
                    <LView className="h-[18.667px] relative shrink-0 w-[16.667px]" node="1:8330" name="Margin">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["5a834f4e7eae2b6b.svg"]} />
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8332" name="Container">
                      <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8333" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--lỗi\/mặc-định,#ba1a1a)] tracking-[0.12px] whitespace-nowrap" node="1:8334">
                          <LText className="leading-[16px] mb-0" node="1:8334">Lựa chọn của bạn: Khi BLoC chuyển sang</LText>
                          <LText className="leading-[16px]" node="1:8334">State hoàn tất</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:8335" name="Margin">
                        <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8336" name="Container">
                          <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="1:8337">
                            <LText className="leading-[18px] mb-0" node="1:8337">Chưa chính xác — Chuyển state không đồng</LText>
                            <LText className="leading-[18px]" node="1:8337">nghĩa với hủy instance của BLoC.</LText>
                          </LView>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex gap-[8px] items-start p-[8px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:8338" name="Correct Answer">
                    <LView className="h-[18.667px] relative shrink-0 w-[16.667px]" node="1:8339" name="Margin">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["388f6e8de2943b6e.svg"]} />
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8341" name="Container">
                      <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8342" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.12px] whitespace-nowrap" node="1:8343">
                          <LText className="leading-[16px] mb-0" node="1:8343">Đáp án đúng: Trong dispose() của</LText>
                          <LText className="leading-[16px]" node="1:8343">StatefulWidget hoặc khi Provider đóng</LText>
                        </LView>
                      </LView>
                      <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:8344" name="Margin">
                        <LText className=" relative shrink-0 w-full leading-[21px]" node="1:8345" name="Container"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[18px]" node="1:8345">{`Chuẩn xác — `} </LText><LText className=" bg-[var(--nền\/phụ-2,#e7eeff)]   rounded-[var(--bo-góc\/8,8px)]    [word-break:break-word]    font-['Roboto_Mono:Regular'] font-normal  leading-[0]  text-[12px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[16px]" node="1:8345">BlocProvider </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[18px]" node="1:8345">{` tự động đóng`} </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[18px] mb-0" node="1:8345">bloc nếu khởi tạo trực tiếp trong nó, ngược </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[18px]" node="1:8345">{`lại ta cần gọi ở `} </LText><LText className=" bg-[var(--nền\/phụ-2,#e7eeff)]   rounded-[var(--bo-góc\/8,8px)]    [word-break:break-word]    font-['Roboto_Mono:Regular'] font-normal  leading-[0]  text-[12px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[16px]" node="1:8345">dispose() </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/phụ,#434655)]  whitespace-nowrap leading-[18px]" node="1:8345">. </LText></LText>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start pb-[8px] relative shrink-0 w-full" node="1:8354" name="AI Deep Dive Box:margin">
                <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-col gap-[6px] items-start p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:8355" name="AI Deep Dive Box">
                  <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:8356" name="Container">
                    <LView className="h-[13.458px] relative shrink-0 w-[15.583px]" node="1:8357" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["29b8262ebc7a4d7f.svg"]} />
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8359" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.12px] whitespace-nowrap" node="1:8360">
                        <LText className="leading-[16px]" node="1:8360">Nguy cơ rò rỉ bộ nhớ (Memory Leak)</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LText className=" relative shrink-0 w-full leading-[21px]" node="1:8361" name="Container"><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px] mb-0" node="1:8361">BLoC quản lý StreamController bên dưới. Nếu </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px]" node="1:8361">{`không giải phóng bằng `} </LText><LText className=" bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch    px-[4px] py-px rounded-[var(--bo-góc\/8,8px)]  [word-break:break-word]   font-['Roboto_Mono:Regular'] font-normal  leading-[0]  shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] whitespace-nowrap leading-[16px]" node="1:8361">close() </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px]" node="1:8361">{` khi widget`} </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px] mb-0" node="1:8361">unmount, Stream listener vẫn tồn tại ngầm </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px] mb-0" node="1:8361">trong RAM, làm tiêu tốn bộ nhớ và phát sinh </LText><LText className=" [word-break:break-word]    font-['Be_Vietnam_Pro:Regular']  leading-[0]  not-italic text-[13px] text-[color:var(--chữ\/chính,#111c2d)]  whitespace-nowrap leading-[21.13px]" node="1:8361">ngoại lệ không mong muốn. </LText></LText>
                </LView>
              </LView>
              <LView className="content-stretch flex items-center justify-between pt-[6px] relative shrink-0 w-full" node="1:8367" name="Quick Action Utilities">
                <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex gap-[6px] items-center px-[12px] py-[6px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8368" name="Button" action={true} label="Xem Code Mẫu Lab 4">
                  <LView className="relative shrink-0 size-[12px]" node="1:8369" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["837f916555d792b5.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8371">
                    <LText className="leading-[14px]" node="1:8371">Xem Code Mẫu Lab 4</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex gap-[6px] items-center px-[12px] py-[6px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8372" name="Button" action={true} label="Lưu sổ tay ôn thi">
                  <LView className="h-[12px] relative shrink-0 w-[10.667px]" node="1:8373" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["adea4155c3e2e1b7.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8375">
                    <LText className="leading-[14px]" node="1:8375">Lưu sổ tay ôn thi</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
            <LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex flex-col items-start overflow-clip p-[16px] relative rounded-[var(--bo-góc\/16,16px)] shadow-[0px_2px_12px_0px_#0000000a] shrink-0 w-full" node="1:8376" name="Article - Card 3: Question 1 (Correct Example)">
              <LView className="content-stretch flex flex-col items-start pb-[8px] relative shrink-0 w-full" node="1:8377" name="Top question badge & meta:margin">
                <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:8378" name="Top question badge & meta">
                  <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:8379" name="Container">
                    <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[24px]" node="1:8380" name="Background">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8381">
                        <LText className="leading-[14px]" node="1:8381">1</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8382" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] whitespace-nowrap" node="1:8383">
                        <LText className="leading-[16px]" node="1:8383">Câu 1 / 10</LText>
                      </LView>
                    </LView>
                    <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8384" name="Background">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8385">
                        <LText className="leading-[14px]" node="1:8385">Mức độ: Cơ bản</LText>
                      </LView>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex gap-[2px] items-center relative shrink-0" node="1:8386" name="Container">
                    <LView className="h-[8.017px] relative shrink-0 w-[10.867px]" node="1:8387" name="Container">
                      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["89d13e81e5d7006f.svg"]} />
                    </LView>
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.22px] whitespace-nowrap" node="1:8389">
                      <LText className="leading-[14px]" node="1:8389">+1,0 điểm</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start pb-[8px] relative shrink-0 w-full" node="1:8390" name="Heading 4 - Question Prompt:margin">
                <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8391" name="Heading 4 - Question Prompt">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] w-full" node="1:8392">
                    <LText className="leading-[22px] mb-0" node="1:8392">Trong kiến trúc BLoC, thành phần nào</LText>
                    <LText className="leading-[22px] mb-0" node="1:8392">chịu trách nhiệm tiếp nhận Event trực</LText>
                    <LText className="leading-[22px]" node="1:8392">tiếp từ phía người dùng UI?</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start pb-[6px] relative shrink-0 w-full" node="1:8393" name="Correct Answer:margin">
                <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex gap-[8px] items-start p-[8px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:8394" name="Correct Answer">
                  <LView className="h-[18.667px] relative shrink-0 w-[16.667px]" node="1:8395" name="Margin">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["388f6e8de2943b6e.svg"]} />
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8397" name="Container">
                    <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8398" name="Container">
                      <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.12px] whitespace-nowrap" node="1:8399">
                        <LText className="leading-[16px] mb-0" node="1:8399">Lựa chọn của bạn: Sink / Event Handler (Chính</LText>
                        <LText className="leading-[16px]" node="1:8399">xác)</LText>
                      </LView>
                    </LView>
                    <LView className="content-stretch flex flex-col items-start pt-[2px] relative shrink-0 w-full" node="1:8400" name="Margin">
                      <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8401" name="Container">
                        <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="1:8402">
                          <LText className="leading-[18px] mb-0" node="1:8402">UI dispatch Event vào Sink, BLoC xử lý</LText>
                          <LText className="leading-[18px] mb-0" node="1:8402">business logic và đẩy State ra Stream cho UI</LText>
                          <LText className="leading-[18px]" node="1:8402">rebuild.</LText>
                        </LView>
                      </LView>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView></LView>
      </LView><LView className=" backdrop-blur-[24px]  content-stretch drop-shadow-[0px_-4px_12px_#0000000f] flex flex-col items-start  pb-[28px] pt-[12px] px-[16px]  relative w-full mt-[16px]" node="1:8403" name="Aside - Section 6: Sticky Floating Bottom Action Bar">
        <LView className="absolute bg-[var(--nền\/thẻ,white)] inset-0 opacity-90" node="52:6911" name="Nền" />
        <LView className="flex gap-[12px] items-center justify-between w-full" node="1:8404" name="Container">
          <LView className="bg-[var(--nền\/chọn,#dce1ff)] col-1 content-stretch flex gap-[8px] h-[48px] items-center justify-center justify-self-stretch px-[12px] relative rounded-[var(--bo-góc\/tròn,9999px)] row-1 self-center shrink-0" node="1:8405" name="Button - Retake Mistaken Questions" action={true} label="Làm lại 2 câu sai">
            <LView className="h-[15.375px] relative shrink-0 w-[13.333px]" node="1:8406" name="Container">
              <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2b41ce5c52309b20.svg"]} />
            </LView>
            <LView className="content-stretch flex flex-col items-center overflow-clip relative shrink-0" node="1:8408" name="Container">
              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] text-center tracking-[0.12px] whitespace-nowrap" node="1:8409">
                <LText className="leading-[16px]" node="1:8409">Làm lại 2 câu sai</LText>
              </LView>
            </LView>
          </LView>
          <LView className="bg-[var(--chính\/mặc-định,#004cdc)] col-2 content-stretch flex gap-[8px] h-[48px] items-center justify-center justify-self-stretch px-[12px] relative rounded-[var(--bo-góc\/tròn,9999px)] row-1 self-center shrink-0" node="1:8410" name="Main Continue Action Button" action={true} label="Lưu & Hoàn tất">
            <LView className="-translate-y-1/2 absolute h-[48px] left-0 right-[-0.31px] rounded-[var(--bo-góc\/tròn,9999px)] shadow-[0px_10px_15px_-3px_#2b66ff40,0px_4px_6px_-4px_#2b66ff40] top-1/2" node="1:8411" name="Main Continue Action Button:shadow" />
            <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:8412" name="Container">
              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center whitespace-nowrap" node="1:8413">
                <LText className="leading-[18px]" node="1:8413">{`Lưu & Hoàn tất`}</LText>
              </LView>
            </LView>
            <LView className="relative shrink-0 size-[13.333px]" node="1:8414" name="Container">
              <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2883bd99ab993e3e.svg"]} />
            </LView>
          </LView>
        </LView>
      </LView></LView>;
}
function LearningFrame_1_8431() {
  return <LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start relative  w-full pb-[20px]" node="1:8431" name="24. Thống kê ôn tập & Chuỗi học tập"><LView className=" backdrop-blur-[24px] content-stretch drop-shadow-[0px_1px_4px_#0000000a] flex flex-col items-start    relative w-full" node="1:8685" name="Header">
        <LView className="absolute bg-[var(--nền\/màn,#f9f9ff)] inset-0 opacity-80" node="52:6928" name="Nền" />
        <LView className="content-stretch flex gap-[8px] h-[64px] items-center px-[16px] relative shrink-0 w-full" node="1:8686" name="Container">
          <LView className="content-stretch flex flex-[1_0_0] gap-[6px] items-center min-w-px relative" node="1:8687" name="Container">
            <LView className="content-stretch flex h-[44px] items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-[37.33px]" node="1:8688" name="Button - Quay lại danh sách quiz" action={true} label="">
              <LView className="relative shrink-0 size-[16px]" node="1:8689" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["74d41173b4d0d732.svg"]} />
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col items-start overflow-clip pr-[5.75px] relative shrink-0" node="1:8691" name="Heading 1">
              <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic overflow-hidden relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] text-ellipsis whitespace-nowrap" node="1:8692">
                <LText className="leading-[22px]" node="1:8692">Thống kê ôn tập</LText>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:8693" name="Container">
            <LView className="content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[44px]" node="1:8694" name="Button - Chia sẻ kết quả" action={true} label="">
              <LView className="h-[18.333px] relative shrink-0 w-[16.5px]" node="1:8695" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["19c1e84b768c8ca9.svg"]} />
              </LView>
            </LView>
            <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[32px]" node="1:8697" name="Background">
              <LView className="relative shrink-0 size-[12px]" node="1:8698" name="Container">
                <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2bb1ac0568df24a4.svg"]} />
              </LView>
            </LView>
          </LView>
        </LView>
      </LView><LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col items-start min-h-[780px]  relative shrink-0 w-full" node="1:8432" name="Main">
        <LView className="content-stretch flex flex-col gap-[16px] items-start pb-[16px] pt-[12px] px-[16px] relative shrink-0 w-full" node="1:8433" name="Container">
          <LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shadow-[0px_1px_2px_0px_#0000000d] shrink-0 w-full" node="1:8434" name="Section - 2. Thẻ Hero Chuỗi học tập (Study Streak Card)">
            <LView className="absolute bg-[var(--chính\/mặc-định,#004cdc)] opacity-5 right-[-32px] rounded-[var(--bo-góc\/tròn,9999px)] size-[144px] top-[-32px]" node="1:8435" name="Overlay" />
            <LView className="absolute bg-[var(--hoàn-thành\/mặc-định,#00675e)] bottom-[-24px] left-[-24px] opacity-5 rounded-[var(--bo-góc\/tròn,9999px)] size-[96px]" node="1:8436" name="Overlay" />
            <LView className="content-stretch flex items-start justify-between relative shrink-0 w-full" node="1:8437" name="Container">
              <LView className="content-stretch flex gap-[12px] items-center relative shrink-0" node="1:8438" name="Container">
                <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex items-center justify-center relative rounded-[var(--bo-góc\/12,12px)] shrink-0 size-[56px]" node="1:8439" name="Background+Shadow">
                  <LView className="h-[24px] relative shrink-0 w-[21.333px]" node="1:8440" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["152a60c5d933e718.svg"]} />
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col gap-[2px] items-start relative shrink-0" node="1:8442" name="Container">
                  <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8443" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.55px] w-[131px]" node="1:8444">
                      <LText className="leading-[14px]" node="1:8444">Chuỗi học tập hiện tại</LText>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8445" name="Heading 2">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[18px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[-0.18px] whitespace-nowrap" node="1:8446">
                      <LText className="leading-[24px] mb-0" node="1:8446">14 ngày liên</LText>
                      <LText className="leading-[24px]" node="1:8446">tiếp 🔥</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--ai\/nền,#eaddff)] content-stretch flex gap-[3.99px] items-center px-[10px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8447" name="Background">
                <LView className="relative shrink-0 size-[10.5px]" node="1:8448" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["cc4b791c1d4d356d.svg"]} />
                </LView>
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] tracking-[0.22px] whitespace-nowrap" node="1:8450">
                  <LText className="leading-[14px]" node="1:8450">Kỷ lục: 21 ngày</LText>
                </LView>
              </LView>
            </LView>
            <LView className="content-stretch flex gap-[6px] items-start justify-center relative shrink-0 w-full" node="1:8451" name="Lịch 7 ngày trong tuần">
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] items-center min-w-px relative" node="1:8452" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8453" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8454">
                    <LText className="leading-[14px]" node="1:8454">T2</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[36px]" node="1:8455" name="Background">
                  <LView className="h-[9.019px] relative shrink-0 w-[12.225px]" node="1:8456" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["192a1b8fdb709275.svg"]} />
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] items-center min-w-px relative" node="1:8458" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8459" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8460">
                    <LText className="leading-[14px]" node="1:8460">T3</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[36px]" node="1:8461" name="Background">
                  <LView className="h-[9.019px] relative shrink-0 w-[12.225px]" node="1:8462" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["192a1b8fdb709275.svg"]} />
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] items-center min-w-px relative" node="1:8464" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8465" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8466">
                    <LText className="leading-[14px]" node="1:8466">T4</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[36px]" node="1:8467" name="Background">
                  <LView className="h-[9.019px] relative shrink-0 w-[12.225px]" node="1:8468" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["192a1b8fdb709275.svg"]} />
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] items-center min-w-px relative" node="1:8470" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8471" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8472">
                    <LText className="leading-[14px]" node="1:8472">T5</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[36px]" node="1:8473" name="Background">
                  <LView className="h-[9.019px] relative shrink-0 w-[12.225px]" node="1:8474" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["192a1b8fdb709275.svg"]} />
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] items-center min-w-px relative" node="1:8476" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8477" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:8478">
                    <LText className="leading-[14px]" node="1:8478">T6</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[36px]" node="1:8479" name="Background">
                  <LView className="-translate-x-1/2 absolute left-1/2 rounded-[var(--bo-góc\/tròn,9999px)] shadow-[0px_4px_6px_-1px_#0000001a,0px_2px_4px_-2px_#0000001a] size-[36px] top-0" node="1:8480" name="Overlay+Shadow" />
                  <LView className="h-[15px] relative shrink-0 w-[12px]" node="1:8481" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["05f673d9819c3206.svg"]} />
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] items-center min-w-px relative" node="1:8483" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8484" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8485">
                    <LText className="leading-[14px]" node="1:8485">T7</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[36px]" node="1:8486" name="Background">
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8487" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8488">
                      <LText className="leading-[14px]" node="1:8488">19</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] items-center min-w-px relative" node="1:8489" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8490" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8491">
                    <LText className="leading-[14px]" node="1:8491">CN</LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[36px]" node="1:8492" name="Background">
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8493" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8494">
                      <LText className="leading-[14px]" node="1:8494">20</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
            <LView className="content-stretch flex gap-[8px] items-start justify-center relative shrink-0 w-full" node="1:8495" name="Chỉ số nhanh bên dưới">
              <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px p-[12px] relative rounded-[var(--bo-góc\/12,12px)]" node="1:8496" name="Background">
                <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:8497" name="Container">
                  <LView className="relative shrink-0 size-[13.333px]" node="1:8498" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["73118cae188e30a8.svg"]} />
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8500" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8501">
                      <LText className="leading-[14px]" node="1:8501">Thời gian tuần này</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="[word-break:break-word] content-baseline flex flex-wrap font-['Be_Vietnam_Pro:SemiBold'] gap-[6px] items-baseline leading-[0] not-italic relative shrink-0 w-full whitespace-nowrap" node="1:8502" name="Paragraph">
                  <LView className="flex flex-col justify-center relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)]" node="1:8503">
                    <LText className="leading-[22px]" node="1:8503">12h 45p</LText>
                  </LView>
                  <LView className="flex flex-col justify-center relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.22px]" node="1:8504">
                    <LText className="leading-[14px]" node="1:8504">+18%</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px p-[12px] relative rounded-[var(--bo-góc\/12,12px)]" node="1:8505" name="Background">
                <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:8506" name="Container">
                  <LView className="relative shrink-0 size-[13.333px]" node="1:8507" name="Container">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["225de51f75f3a330.svg"]} />
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8509" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8510">
                      <LText className="leading-[14px]" node="1:8510">Điểm XP tích lũy</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex items-baseline relative shrink-0 w-full" node="1:8511" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:8512">
                    <LText className="leading-[22px]" node="1:8512">1.420 XP</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col items-start p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:8513" name="Section - 3. UniBot AI Nhận xét thói quen học tập">
            <LView className="content-stretch flex gap-[8px] items-start relative shrink-0 w-full" node="1:8514" name="Container">
              <LView className="max-w-[334px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[48px]" node="1:8515" name="AB6AXuDg_sEOe3kkBKUlhZOvUZLKr4yaukNVGpCglfGQHW5Yli98wnEJqIOgYw1LFAAHYToayKd5GSRL4GtLSnLApWBwd8yyiESuGpSySyaiIZOZceSyGm2hStBcSHf6dtkN1djXOrXr8JsuAp9LNcsa5AxR-LXk1AP4PtDUKXG-Vin9Q6ozjo1-6s0OCUapnvxlnMDZF70hFG0_kerirhf7W5Z4ygc14Ze0Tx4tttydNw">
                <LView aria-hidden className="absolute inset-0 pointer-events-none rounded-[var(--bo-góc\/tròn,9999px)]">
                  <LView className="absolute bg-[var(--nền\/chọn,#dce1ff)] inset-0 rounded-[var(--bo-góc\/tròn,9999px)]" />
                  <LView className="absolute inset-0 overflow-hidden rounded-[var(--bo-góc\/tròn,9999px)]">
                    <LImage alt="" className="absolute h-full left-[-41.76%] max-w-none top-0 w-[183.51%]" src={learningMoreAssets["9136bbf16829a067.png"]} />
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative" node="1:8516" name="Container">
                <LView className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" node="1:8517" name="Container">
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8518" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.12px] whitespace-nowrap" node="1:8519">
                      <LText className="leading-[16px]" node="1:8519">UniBot AI</LText>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex flex-col items-start px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8520" name="Background">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/chữ-trên-nền-chọn,#00164e)] tracking-[0.22px] whitespace-nowrap" node="1:8521">
                      <LText className="leading-[14px]" node="1:8521">Gợi ý thông minh</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start pb-[4px] relative shrink-0 w-full" node="1:8522" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[#111c2d] text-[14px] w-full" node="1:8523">
                    <LText className="leading-[20px] mb-0" node="1:8523">Bạn thường học tập trung nhất vào</LText>
                    <LText className="mb-0" node="1:8523">
                      <LText className="leading-[20px]">{`khung giờ `}</LText>
                      <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[20px] not-italic text-[#004cdc]">20:00–22:30</LText>
                      <LText className="leading-[20px]">. Duy trì nhịp độ</LText>
                    </LText>
                    <LText className="leading-[20px] mb-0" node="1:8523">này giúp khả năng ghi nhớ dài hạn tăng</LText>
                    <LText node="1:8523">
                      <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[20px] not-italic text-[#00675e]">35%</LText>
                      <LText className="leading-[20px]">!</LText>
                    </LText>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex gap-[6px] items-center px-[16px] py-[8px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8524" name="Button" action={true} label="Đặt lịch nhắc ôn tập 20:00">
                  <LView className="h-[15.038px] relative shrink-0 w-[15px]" node="1:8525" name="Icon">
                    <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["8fce7db1e8550a7f.svg"]} />
                  </LView>
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chính\/mặc-định,#004cdc)] text-center tracking-[0.12px] whitespace-nowrap" node="1:8526">
                    <LText className="leading-[16px]" node="1:8526">Đặt lịch nhắc ôn tập 20:00</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col gap-[12px] items-start p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:8527" name="Section - 4. Biểu đồ Thời gian ôn tập theo tuần (Weekly Study Hours)">
            <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:8528" name="Container">
              <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8529" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8530" name="Heading 3">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:8531">
                    <LText className="leading-[22px]" node="1:8531">Thời gian ôn tập</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8532" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Regular'] justify-center leading-[0] not-italic relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] whitespace-nowrap" node="1:8533">
                    <LText className="leading-[18px] mb-0" node="1:8533">{`Phân bổ Quiz &`}</LText>
                    <LText className="leading-[18px]" node="1:8533">Flashcard</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] content-stretch flex items-start p-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8534" name="Background">
                <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex flex-col items-center justify-center px-[23.47px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8535" name="Button" action={true} label="Tuần này">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8536">
                    <LText className="leading-[14px] mb-0" node="1:8536">Tuần</LText>
                    <LText className="leading-[14px]" node="1:8536">này</LText>
                  </LView>
                </LView>
                <LView className="content-stretch flex flex-col items-center justify-center px-[23.42px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8537" name="Button" action={true} label="Tháng này">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8538">
                    <LText className="leading-[14px] mb-0" node="1:8538">Tháng</LText>
                    <LText className="leading-[14px]" node="1:8538">này</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
            <LView className="content-stretch flex gap-[12px] items-center relative shrink-0 w-full" node="1:8539" name="Chú thích">
              <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:8540" name="Container">
                <LView className="bg-[var(--chính\/mặc-định,#004cdc)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[10px]" node="1:8541" name="Background" />
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8542" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8543">
                    <LText className="leading-[14px]" node="1:8543">Làm Quiz</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex gap-[6px] items-center relative shrink-0" node="1:8544" name="Container">
                <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[10px]" node="1:8545" name="Background" />
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8546" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8547">
                    <LText className="leading-[14px]" node="1:8547">Ôn Flashcard</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
            <LView className="content-stretch flex gap-[8px] h-[164px] items-end justify-center pt-[28px] relative shrink-0 w-full" node="1:8548" name="Biểu đồ cột 7 ngày">
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] h-full items-center justify-end min-w-px relative" node="1:8549" name="Container">
                <LView className="content-stretch flex flex-col h-[70.72px] items-start justify-end max-w-[26px] overflow-clip relative rounded-tl-[8px] rounded-tr-[8px] shrink-0 w-[26px]" node="1:8550" name="Container">
                  <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] h-[31.81px] relative shrink-0 w-full" node="1:8551" name="Background" />
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] h-[38.89px] relative shrink-0 w-full" node="1:8552" name="Background" />
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8553" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8554">
                    <LText className="leading-[14px]" node="1:8554">T2</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] h-full items-center justify-end min-w-px relative" node="1:8555" name="Container">
                <LView className="content-stretch flex flex-col h-[92.47px] items-start justify-end max-w-[26px] overflow-clip relative rounded-tl-[8px] rounded-tr-[8px] shrink-0 w-[26px]" node="1:8556" name="Container">
                  <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] h-[36.98px] relative shrink-0 w-full" node="1:8557" name="Background" />
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] h-[55.47px] relative shrink-0 w-full" node="1:8558" name="Background" />
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8559" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8560">
                    <LText className="leading-[14px]" node="1:8560">T3</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] h-full items-center justify-end min-w-px relative" node="1:8561" name="Container">
                <LView className="content-stretch flex flex-col h-[59.83px] items-start justify-end max-w-[26px] overflow-clip relative rounded-tl-[8px] rounded-tr-[8px] shrink-0 w-[26px]" node="1:8562" name="Container">
                  <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] flex-[1_0_0] mb-[-0.01px] min-h-px relative w-full" node="1:8563" name="Background" />
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] flex-[1_0_0] min-h-px relative w-full" node="1:8564" name="Background" />
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8565" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8566">
                    <LText className="leading-[14px]" node="1:8566">T4</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] h-full items-center justify-end min-w-px relative" node="1:8567" name="Container">
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8568" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:8569">
                    <LText className="leading-[14px]" node="1:8569">2.5h</LText>
                  </LView>
                </LView>
                <LView className="content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-[1_0_0] flex-col items-start justify-end max-w-[26px] min-h-px overflow-clip relative rounded-tl-[8px] rounded-tr-[8px] w-[26px]" node="1:8570" name="Overlay+Shadow">
                  <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] h-[40.31px] relative shrink-0 w-full" node="1:8571" name="Background" />
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] h-[55.67px] relative shrink-0 w-full" node="1:8572" name="Background" />
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8573" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:Bold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:8574">
                    <LText className="leading-[14px]" node="1:8574">T5</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] h-full items-center justify-end min-w-px relative" node="1:8575" name="Container">
                <LView className="content-stretch flex flex-col h-[103.36px] items-start justify-end max-w-[26px] overflow-clip relative rounded-tl-[8px] rounded-tr-[8px] shrink-0 w-[26px]" node="1:8576" name="Container">
                  <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] h-[49.61px] relative shrink-0 w-full" node="1:8577" name="Background" />
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] h-[53.73px] relative shrink-0 w-full" node="1:8578" name="Background" />
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8579" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8580">
                    <LText className="leading-[14px]" node="1:8580">T6</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] h-full items-center justify-end min-w-px relative" node="1:8581" name="Container">
                <LView className="content-stretch flex flex-col h-[48.95px] items-start justify-end max-w-[26px] overflow-clip relative rounded-tl-[8px] rounded-tr-[8px] shrink-0 w-[26px]" node="1:8582" name="Container">
                  <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] h-[29.36px] relative shrink-0 w-full" node="1:8583" name="Background" />
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] h-[19.58px] relative shrink-0 w-full" node="1:8584" name="Background" />
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8585" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8586">
                    <LText className="leading-[14px]" node="1:8586">T7</LText>
                  </LView>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-[1_0_0] flex-col gap-[6px] h-full items-center justify-end min-w-px relative" node="1:8587" name="Container">
                <LView className="content-stretch flex flex-col h-[81.59px] items-start justify-end max-w-[26px] overflow-clip relative rounded-tl-[8px] rounded-tr-[8px] shrink-0 w-[26px]" node="1:8588" name="Container">
                  <LView className="bg-[var(--hoàn-thành\/mặc-định,#00675e)] h-[28.55px] relative shrink-0 w-full" node="1:8589" name="Background" />
                  <LView className="bg-[var(--chính\/mặc-định,#004cdc)] h-[53.03px] relative shrink-0 w-full" node="1:8590" name="Background" />
                </LView>
                <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8591" name="Container">
                  <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] whitespace-nowrap" node="1:8592">
                    <LText className="leading-[14px]" node="1:8592">CN</LText>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="content-stretch flex gap-[8px] items-start justify-center relative shrink-0 w-full" node="1:8593" name="Section - 5. Thống kê hiệu suất Quiz & Flashcard (Mastery Overview)">
            <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-[1_0_0] flex-col items-start justify-between min-w-px p-[12px] relative rounded-[var(--bo-góc\/12,12px)]" node="1:8594" name="Background+Shadow">
              <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/12,12px)] shrink-0 size-[40px]" node="1:8595" name="Background">
                <LView className="relative shrink-0 size-[18.333px]" node="1:8596" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["b47b035321b03d75.svg"]} />
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start pt-[12px] relative shrink-0 w-full" node="1:8598" name="Margin">
                <LView className="content-stretch flex flex-col gap-[2px] items-start pb-px relative shrink-0 w-full" node="1:8599" name="Container">
                  <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8600" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] w-full" node="1:8601">
                      <LText className="leading-[14px]" node="1:8601">Bài Quiz đã làm</LText>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start pb-[6px] relative shrink-0 w-full" node="1:8602" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[18px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[-0.18px] w-full" node="1:8603">
                      <LText className="leading-[24px]" node="1:8603">28 bài</LText>
                    </LView>
                  </LView>
                  <LView className="bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex items-center px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8604" name="Background">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/chữ-trên-nền-chọn,#00164e)] tracking-[0.22px] whitespace-nowrap" node="1:8605">
                      <LText className="leading-[14px]" node="1:8605">Chính xác TB: 84%</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
            <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-[1_0_0] flex-col items-start justify-between min-w-px p-[12px] relative rounded-[var(--bo-góc\/12,12px)]" node="1:8606" name="Background+Shadow">
              <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex items-center justify-center relative rounded-[var(--bo-góc\/12,12px)] shrink-0 size-[40px]" node="1:8607" name="Background">
                <LView className="h-[17.478px] relative shrink-0 w-[18.369px]" node="1:8608" name="Container">
                  <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["d472c0f805726033.svg"]} />
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start pt-[12px] relative shrink-0 w-full" node="1:8610" name="Margin">
                <LView className="content-stretch flex flex-col gap-[2px] items-start pb-px relative shrink-0 w-full" node="1:8611" name="Container">
                  <LView className="content-stretch flex flex-col items-start relative shrink-0 w-full" node="1:8612" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chữ\/phụ,#434655)] tracking-[0.22px] w-full" node="1:8613">
                      <LText className="leading-[14px]" node="1:8613">Flashcards đã thuộc</LText>
                    </LView>
                  </LView>
                  <LText className="[word-break:break-word]  leading-[0] not-italic relative shrink-0 tracking-[-0.18px] w-full whitespace-nowrap leading-[21px]" node="1:8614" name="Paragraph"><LText className="    font-['Be_Vietnam_Pro:SemiBold']   text-[18px] text-[color:var(--chữ\/chính,#111c2d)]  leading-[24px]" node="1:8614">{`315 `} </LText><LText className="    font-['Be_Vietnam_Pro:Regular']   text-[13px] text-[color:var(--chữ\/phụ,#434655)]  leading-[18px]" node="1:8614">/ 400 </LText></LText>
                  <LView className="bg-[var(--hoàn-thành\/nền,#89f5e7)] content-stretch flex items-center px-[8px] py-[2px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8617" name="Background">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/chữ-trên-nền,#00201d)] tracking-[0.22px] whitespace-nowrap" node="1:8618">
                      <LText className="leading-[14px]" node="1:8618">Nhớ dài hạn: 91%</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
          <LView className="bg-[var(--nền\/thẻ,white)] content-stretch drop-shadow-[0px_1px_1px_#0000000d] flex flex-col gap-[12px] items-start p-[12px] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" node="1:8619" name="Section - 6. Tiến độ ghi nhớ theo môn học (Subject Retention)">
            <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:8620" name="Container">
              <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8621" name="Heading 3">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="1:8622">
                  <LText className="leading-[22px]" node="1:8622">Tiến độ ghi nhớ môn học</LText>
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8623" name="Container">
                <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:8624">
                  <LText className="leading-[14px]" node="1:8624">Học kỳ 2</LText>
                </LView>
              </LView>
            </LView>
            <LView className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" node="1:8625" name="Container">
              <LView className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" node="1:8626" name="Môn 1">
                <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:8627" name="Container">
                  <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" node="1:8628" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] whitespace-nowrap" node="1:8629">
                      <LText className="leading-[16px]" node="1:8629">IT008 • Lập trình Thiết bị Di động</LText>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8630" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] tracking-[0.22px] whitespace-nowrap" node="1:8631">
                      <LText className="leading-[14px]" node="1:8631">88% • Rất tốt</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] h-[10px] overflow-clip relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-full" node="1:8632" name="Background">
                  <LView className="absolute bg-[var(--hoàn-thành\/mặc-định,#00675e)] inset-[0_12%_0_0] rounded-[var(--bo-góc\/tròn,9999px)]" node="1:8633" name="Background" />
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" node="1:8634" name="Môn 2">
                <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:8635" name="Container">
                  <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" node="1:8636" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] whitespace-nowrap" node="1:8637">
                      <LText className="leading-[16px]" node="1:8637">{`IT003 • Cấu trúc Dữ liệu & Giải thuật`}</LText>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8638" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--chính\/mặc-định,#004cdc)] tracking-[0.22px] whitespace-nowrap" node="1:8639">
                      <LText className="leading-[14px]" node="1:8639">74% • Khá</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="bg-[var(--nền\/phụ-1,#f0f3ff)] h-[10px] overflow-clip relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-full" node="1:8640" name="Background">
                  <LView className="absolute bg-[var(--chính\/mặc-định,#004cdc)] inset-[0_26%_0_0] rounded-[var(--bo-góc\/tròn,9999px)]" node="1:8641" name="Background" />
                </LView>
              </LView>
              <LView className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" node="1:8642" name="Môn 3">
                <LView className="content-stretch flex items-center justify-between relative shrink-0 w-full" node="1:8643" name="Container">
                  <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0" node="1:8644" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] tracking-[0.12px] whitespace-nowrap" node="1:8645">
                      <LText className="leading-[16px]" node="1:8645">NT101 • An toàn mạng máy tính</LText>
                    </LView>
                  </LView>
                  <LView className="content-stretch flex flex-col items-start relative shrink-0" node="1:8646" name="Container">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--lỗi\/mặc-định,#ba1a1a)] tracking-[0.22px] whitespace-nowrap" node="1:8647">
                      <LText className="leading-[14px]" node="1:8647">52% • Cần ôn thêm</LText>
                    </LView>
                  </LView>
                </LView>
                <LView className="content-stretch flex gap-[8px] items-center relative shrink-0 w-full" node="1:8648" name="Container">
                  <LView className="bg-[var(--lỗi\/nền,#ffdad6)] flex-[1_0_0] h-[10px] min-w-px overflow-clip relative rounded-[var(--bo-góc\/tròn,9999px)]" node="1:8649" name="Background">
                    <LView className="absolute bg-[var(--lỗi\/mặc-định,#ba1a1a)] inset-[0_48.01%_0_0] rounded-[var(--bo-góc\/tròn,9999px)]" node="1:8650" name="Background" />
                  </LView>
                  <LView className="bg-[var(--lỗi\/nền,#ffdad6)] content-stretch flex flex-col items-center justify-center px-[12px] py-[4px] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="1:8651" name="Button" action={true} label="Ôn ngay">
                    <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)] text-center tracking-[0.22px] whitespace-nowrap" node="1:8652">
                      <LText className="leading-[14px]" node="1:8652">Ôn ngay</LText>
                    </LView>
                  </LView>
                </LView>
              </LView>
            </LView>
          </LView>
        </LView>
      </LView><LView className=" backdrop-blur-[24px]  content-stretch flex flex-col items-start  pb-[28px] pt-[12px] px-[16px]  relative w-full mt-[16px]" node="1:8678" name="8. Thanh tác vụ đáy cố định">
        <LView className="absolute bg-[var(--nền\/thẻ,white)] inset-0 opacity-90" node="52:6929" name="Nền" />
        <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex gap-[8.01px] h-[48px] items-center justify-center relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-full" node="1:8679" name="Button" action={true} label="Bắt đầu phiên ôn tập hôm nay">
          <LView className="absolute h-[48px] left-0 right-0 rounded-[var(--bo-góc\/tròn,9999px)] shadow-[0px_4px_6px_-1px_#0000001a,0px_2px_4px_-2px_#0000001a] top-0" node="1:8680" name="Button:shadow" />
          <LView className="content-stretch flex flex-col items-center relative shrink-0" node="1:8681" name="Container">
            <LView className="[word-break:break-word] flex flex-col font-['Be_Vietnam_Pro:SemiBold'] justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[color:var(--chữ\/trên-nền-màu,white)] text-center whitespace-nowrap" node="1:8682">
              <LText className="leading-[18px]" node="1:8682">Bắt đầu phiên ôn tập hôm nay</LText>
            </LView>
          </LView>
          <LView className="relative shrink-0 size-[13.333px]" node="1:8683" name="Container">
            <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["2883bd99ab993e3e.svg"]} />
          </LView>
        </LView>
      </LView></LView>;
}
type CongTcProps = {
  className?: string;
  trngThai?: "Bật";
};
function CongTc({
  className,
  trngThai = "Bật"
}: CongTcProps) {
  return <LView className={className || "h-[32px] relative w-[52px]"} node="49:2584">
      <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["72e701b2673bbd42.svg"]} />
    </LView>;
}
type NutProps = {
  className?: string;
  hinBiuTng?: boolean;
  loi?: "Chính" | "Chữ";
  nhan?: string;
};
function Nut({
  className,
  hinBiuTng = false,
  loi = "Chính",
  nhan = "Tiếp tục"
}: NutProps) {
  const isCh = loi === "Chữ";
  const isChinh = loi === "Chính";
  return <LView className={className || `${String.raw`content-stretch flex gap-[8px] h-[48px] items-center justify-center px-[var(--khoảng-cách\/24,24px)] relative rounded-[var(--bo-góc\/tròn,9999px)] `}${isCh ? "" : String.raw`bg-[var(--chính\/mặc-định,#004cdc)]`}`} id={isCh ? "node-41_1710" : "node-41_1704"} name="Revision action" action={true} label={nhan}>
      {isChinh && hinBiuTng && <LView className="relative shrink-0 size-[20px]" node="49:2386" name="Biểu tượng">
          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["fdd7f766bb634292.svg"]} />
        </LView>}
      {isChinh && <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--chữ\/trên-nền-màu,white)] whitespace-nowrap" node="41:1705">
          {nhan}
        </LText>}
      {isCh && hinBiuTng && <LView className="relative shrink-0 size-[20px]" node="49:2392" name="Biểu tượng">
          <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["5d676fac9fe962f6.svg"]} />
        </LView>}
      {isCh && <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--chính\/mặc-định,#004cdc)] whitespace-nowrap" node="41:1711">
          {nhan}
        </LText>}
    </LView>;
}
type ChipChDProps = {
  className?: string;
  daOn?: boolean;
  tenChD?: string;
};
function ChipChD({
  className,
  daOn = false,
  tenChD = "Cây AVL"
}: ChipChDProps) {
  return <LView className={className || "content-stretch flex h-[48px] items-center pr-[8px] relative"} node="" name="Remove topic" action={true} label={tenChD}>
      <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex gap-[var(--khoảng-cách\/4,4px)] h-[32px] items-center overflow-clip pl-[var(--khoảng-cách\/12,12px)] pr-[var(--khoảng-cách\/4,4px)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" node="49:2597" name="Viên">
        {daOn && <LView className="overflow-clip relative shrink-0 size-[16px]" node="49:2598" name="Dấu đã ôn">
            <LView className="absolute left-0 size-[16px] top-0" node="49:2602" name="check-circle-fill">
              <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["993962fdc2217131.svg"]} />
            </LView>
          </LView>}
        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[16px] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/chính,#111c2d)] whitespace-nowrap" node="49:2599">
          {tenChD}
        </LText>
        {daOn && <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:Regular'] leading-[16px] not-italic relative shrink-0 text-[12px] text-[color:var(--hoàn-thành\/mặc-định,#00675e)] whitespace-nowrap" node="49:2600">
            Đã ôn
          </LText>}
        <LView className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[24px]" node="49:2601" name="Nút bỏ">
          <LView className="relative shrink-0 size-[16px]" node="49:2604" name="x-lg">
            <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["5fd41a590f47ca7c.svg"]} />
          </LView>
        </LView>
      </LView>
      <LView className="-translate-y-1/2 absolute right-0 size-[48px] top-1/2" node="49:2606" name="Vùng chạm nút bỏ" action={true} label="" />
    </LView>;
}
type DongLchOnProps = {
  className?: string;
  chD?: string;
  ngay?: string;
  trngThai?: "Mặc định" | "Hôm nay";
};
function DongLchOn({
  className,
  chD = "Cây AVL",
  ngay = "Thứ 5, 16/10",
  trngThai = "Mặc định"
}: DongLchOnProps) {
  const isHomNay = trngThai === "Hôm nay";
  return <LView className={className || `${String.raw`content-stretch flex gap-[var(--khoảng-cách\/12,12px)] h-[48px] items-center px-[var(--khoảng-cách\/12,12px)] relative rounded-[var(--bo-góc\/8,8px)] w-[326px] `}${isHomNay ? String.raw`bg-[var(--nền\/chọn,#dce1ff)] text-[color:var(--chính\/chữ-trên-nền-chọn,#00164e)]` : String.raw`text-[color:var(--ai\/chữ-trên-nền,#25005a)]`}`} id={isHomNay ? "node-49_2592" : "node-49_2589"}>
      <LText className="font-['Be_Vietnam_Pro:SemiBold'] leading-[16px] relative shrink-0 text-[12px] w-[100px]" node="49:2590">
        {ngay}
      </LText>
      <LText className="flex-[1_0_0] font-['Be_Vietnam_Pro:Regular'] leading-[18px] min-w-px overflow-hidden relative text-[13px] text-ellipsis" node="49:2591">
        {chD}
      </LText>
    </LView>;
}
type NhanTrngThaiProps = {
  className?: string;
  loi?: "AI đề xuất";
};
function NhanTrngThai({
  className,
  loi = "AI đề xuất"
}: NhanTrngThaiProps) {
  return <LView className={className || "bg-[var(--ai\\/nền,#eaddff)] content-stretch flex gap-[var(--khoảng-cách\\/4,4px)] items-center px-[var(--khoảng-cách\\/8,8px)] py-[var(--khoảng-cách\\/4,4px)] relative rounded-[var(--bo-góc\\/8,8px)]"} node="41:1719">
      <LView className="relative shrink-0 size-[16px]" node="41:1733" name="Biểu tượng">
        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["14a72cfb72717c54.svg"]} />
      </LView>
      <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[16px] not-italic relative shrink-0 text-[11px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] whitespace-nowrap" node="41:1720">
        AI đề xuất
      </LText>
    </LView>;
}
type ThongBaoTrongTrangProps = {
  className?: string;
  hanhDng?: string;
  hinHanhDng?: boolean;
  loi?: "Cảnh báo";
  niDung?: string;
  tieuD?: string;
};
function ThongBaoTrongTrang({
  className,
  hanhDng = "Mở cài đặt",
  hinHanhDng = false,
  loi = "Cảnh báo",
  niDung = "Lập trình di động 07:30–09:00 đã có trong lịch thứ Tư.",
  tieuD = "Trùng giờ với buổi học khác"
}: ThongBaoTrongTrangProps) {
  return <LView className={className || "bg-[var(--lỗi\\/nền,#ffdad6)] content-stretch flex gap-[var(--khoảng-cách\\/12,12px)] items-start p-[var(--khoảng-cách\\/12,12px)] relative rounded-[var(--bo-góc\\/12,12px)] w-[358px]"} node="46:2080">
      <LView className="relative shrink-0 size-[20px]" node="46:2081" name="Biểu tượng cảnh báo">
        <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["00277e104029bee2.svg"]} />
      </LView>
      <LView className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[var(--khoảng-cách\/4,4px)] items-start min-w-px not-italic overflow-clip relative" node="46:2085" name="Văn bản">
        <LText className="font-['Be_Vietnam_Pro:Bold'] leading-[20px] relative shrink-0 text-[14px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)] w-full" node="46:2086">
          {tieuD}
        </LText>
        <LText className="font-['Be_Vietnam_Pro:Regular'] leading-[18px] relative shrink-0 text-[13px] text-[color:var(--lỗi\/chữ-trên-nền,#93000a)] w-full" node="46:2087">
          {niDung}
        </LText>
        {hinHanhDng && <LView className="flex flex-col font-['Be_Vietnam_Pro:SemiBold'] h-[48px] justify-center leading-[0] relative shrink-0 text-[13px] text-[color:var(--chính\/mặc-định,#004cdc)] w-full" node="46:2088">
            <LText className="leading-[18px]" node="46:2088">{hanhDng}</LText>
          </LView>}
      </LView>
    </LView>;
}
function LearningFrame_52_272() {
  return <LView className="bg-[var(--nền\/màn,#f9f9ff)] content-stretch flex flex-col gap-[20px] items-center   relative  w-full pb-[20px] px-[16px]" node="52:272" name="50. Kế hoạch ôn tập"><LView className=" content-stretch flex gap-[var(--khoảng-cách\/8,8px)] h-[64px] items-center  px-[var(--khoảng-cách\/16,16px)]   relative w-full" node="52:305" name="Thanh tiêu đề">
        <LView className="absolute bg-[var(--nền\/màn,#f9f9ff)] inset-0 opacity-80" node="I52:305;41:1780" name="Nền" />
        <LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex items-center justify-center overflow-clip relative rounded-[var(--bo-góc\/tròn,9999px)] shadow-[0px_4px_12px_0px_#111c2d0f,0px_1px_3px_0px_#111c2d0f] shrink-0 size-[40px]" node="I52:305;41:1781" name="Nút quay lại" action={true} label="">
          <LView className="relative shrink-0 size-[24px]" node="I52:305;41:1782" name="Biểu tượng">
            <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["205c7476fa7a493f.svg"]} />
          </LView>
        </LView>
        <LText className="[word-break:break-word] flex-[1_0_0] font-['Be_Vietnam_Pro:SemiBold'] leading-[24px] min-w-px not-italic overflow-hidden relative text-[18px] text-[color:var(--chữ\/chính,#111c2d)] text-ellipsis whitespace-nowrap" node="I52:305;41:1789">
          Kế hoạch ôn tập
        </LText>
        <LView className="content-stretch flex gap-[var(--khoảng-cách\/8,8px)] items-start overflow-clip relative shrink-0 size-[40px]" node="I52:305;41:1790" name="Nhóm nút" />
      </LView><LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex flex-col gap-[8px] items-start overflow-clip p-[var(--khoảng-cách\/16,16px)] relative rounded-[var(--bo-góc\/16,16px)] shadow-[0px_4px_12px_0px_#111c2d0f,0px_1px_3px_0px_#111c2d0f] shrink-0 w-full" node="52:273" name="Kỳ thi và tiến độ">
        <LView className="content-stretch flex gap-[8px] items-center overflow-clip relative shrink-0 w-full" node="52:274" name="Hàng đầu">
          <LView className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px not-italic overflow-clip relative" node="52:275" name="Văn bản">
            <LText className="font-['Be_Vietnam_Pro:Bold'] leading-[20px] relative shrink-0 text-[14px] text-[color:var(--chữ\/chính,#111c2d)] w-full" node="52:276">
              Cấu trúc dữ liệu và giải thuật
            </LText>
            <LText className="font-['Be_Vietnam_Pro:Regular'] leading-[18px] relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="52:277">
              Thi giữa kỳ · Thứ 5, 23 tháng 10
            </LText>
          </LView>
          <Nut className="content-stretch flex gap-[8px] h-[48px] items-center justify-center px-[var(--khoảng-cách\/24,24px)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" loi="Chữ" nhan="Đổi kỳ thi" />
        </LView>
        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[22px] not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] w-full" node="52:282">
          Còn 8 ngày
        </LText>
        <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] h-[8px] overflow-clip relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 w-full" node="52:283" name="Thanh tiến độ">
          <LView className="absolute bg-[var(--hoàn-thành\/mặc-định,#00675e)] h-[8px] left-0 rounded-[var(--bo-góc\/tròn,9999px)] top-0 w-[109px]" node="52:284" name="Phần đã ôn" />
        </LView>
        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[16px] not-italic relative shrink-0 text-[12px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="52:285">
          Đã ôn 2/6 chủ đề
        </LText>
      </LView><ThongBaoTrongTrang className="bg-[var(--lỗi\/nền,#ffdad6)] content-stretch flex gap-[var(--khoảng-cách\/12,12px)] items-start p-[var(--khoảng-cách\/12,12px)] relative rounded-[var(--bo-góc\/12,12px)] shrink-0 w-full" niDung="Cây nhị phân tìm kiếm chưa ôn xong hôm qua. Lịch ôn bên dưới chia lại phần còn lại cho 8 ngày." tieuD="Còn 1 chủ đề chưa ôn kịp" /><LView className="bg-[var(--ai\/nền,#eaddff)] content-stretch flex flex-col gap-[var(--khoảng-cách\/12,12px)] items-start overflow-clip p-[var(--khoảng-cách\/16,16px)] relative rounded-[var(--bo-góc\/16,16px)] shrink-0 w-full" node="52:295" name="Lịch ôn đề xuất">
        <NhanTrngThai className="bg-[var(--ai\/nền,#eaddff)] content-stretch flex gap-[var(--khoảng-cách\/4,4px)] items-center px-[var(--khoảng-cách\/8,8px)] py-[var(--khoảng-cách\/4,4px)] relative rounded-[var(--bo-góc\/8,8px)] shrink-0" />
        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:Regular'] leading-[18px] min-w-full not-italic relative shrink-0 text-[13px] text-[color:var(--ai\/chữ-trên-nền,#25005a)] w-[min-content]" node="52:333">
          Dời phần trễ vào hôm nay, giữ ngày cuối để ôn tổng hợp.
        </LText>
        <LView className="content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" node="52:334" name="Các ngày ôn">
          <DongLchOn chD="Cây nhị phân tìm kiếm (ôn bù)" className="[word-break:break-word] bg-[var(--nền\/chọn,#dce1ff)] content-stretch flex gap-[var(--khoảng-cách\/12,12px)] h-[48px] items-center not-italic px-[var(--khoảng-cách\/12,12px)] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 text-[color:var(--chính\/chữ-trên-nền-chọn,#00164e)] w-full" ngay="Hôm nay, 15/10" trngThai="Hôm nay" />
          <DongLchOn className="[word-break:break-word] content-stretch flex gap-[var(--khoảng-cách\/12,12px)] h-[48px] items-center not-italic px-[var(--khoảng-cách\/12,12px)] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 text-[color:var(--ai\/chữ-trên-nền,#25005a)] w-full" />
          <DongLchOn chD="Cây AVL: bài tập phép xoay" className="[word-break:break-word] content-stretch flex gap-[var(--khoảng-cách\/12,12px)] h-[48px] items-center not-italic px-[var(--khoảng-cách\/12,12px)] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 text-[color:var(--ai\/chữ-trên-nền,#25005a)] w-full" ngay="Thứ 6, 17/10" />
          <DongLchOn chD="Bảng băm" className="[word-break:break-word] content-stretch flex gap-[var(--khoảng-cách\/12,12px)] h-[48px] items-center not-italic px-[var(--khoảng-cách\/12,12px)] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 text-[color:var(--ai\/chữ-trên-nền,#25005a)] w-full" ngay="Thứ 7, 18/10" />
          <DongLchOn chD="Bảng băm: bài tập" className="[word-break:break-word] content-stretch flex gap-[var(--khoảng-cách\/12,12px)] h-[48px] items-center not-italic px-[var(--khoảng-cách\/12,12px)] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 text-[color:var(--ai\/chữ-trên-nền,#25005a)] w-full" ngay="Chủ nhật, 19/10" />
          <DongLchOn chD="Đồ thị" className="[word-break:break-word] content-stretch flex gap-[var(--khoảng-cách\/12,12px)] h-[48px] items-center not-italic px-[var(--khoảng-cách\/12,12px)] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 text-[color:var(--ai\/chữ-trên-nền,#25005a)] w-full" ngay="Thứ 2, 20/10" />
          <DongLchOn chD="Đồ thị: bài tập" className="[word-break:break-word] content-stretch flex gap-[var(--khoảng-cách\/12,12px)] h-[48px] items-center not-italic px-[var(--khoảng-cách\/12,12px)] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 text-[color:var(--ai\/chữ-trên-nền,#25005a)] w-full" ngay="Thứ 3, 21/10" />
          <DongLchOn chD="Ôn tổng hợp" className="[word-break:break-word] content-stretch flex gap-[var(--khoảng-cách\/12,12px)] h-[48px] items-center not-italic px-[var(--khoảng-cách\/12,12px)] relative rounded-[var(--bo-góc\/8,8px)] shrink-0 text-[color:var(--ai\/chữ-trên-nền,#25005a)] w-full" ngay="Thứ 4, 22/10" />
        </LView>
      </LView><LView className="content-stretch flex flex-col gap-[var(--khoảng-cách\/8,8px)] items-start overflow-clip relative shrink-0 w-full" node="52:296" name="Chủ đề cần ôn">
        <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[22px] min-w-full not-italic relative shrink-0 text-[16px] text-[color:var(--chữ\/chính,#111c2d)] w-[min-content]" node="52:359">
          Chủ đề cần ôn
        </LText>
        <LView className="content-start flex flex-wrap gap-[0px_8px] items-start overflow-clip relative shrink-0 w-full" node="52:360" name="Danh sách chủ đề">
          <ChipChD className="content-stretch flex h-[48px] items-center pr-[8px] relative shrink-0" daOn tenChD="Danh sách liên kết" />
          <ChipChD className="content-stretch flex h-[48px] items-center pr-[8px] relative shrink-0" daOn tenChD="Ngăn xếp và hàng đợi" />
          <ChipChD className="content-stretch flex h-[48px] items-center pr-[8px] relative shrink-0" tenChD="Cây nhị phân tìm kiếm" />
          <ChipChD className="content-stretch flex h-[48px] items-center pr-[8px] relative shrink-0" />
          <ChipChD className="content-stretch flex h-[48px] items-center pr-[8px] relative shrink-0" tenChD="Bảng băm" />
          <ChipChD className="content-stretch flex h-[48px] items-center pr-[8px] relative shrink-0" tenChD="Đồ thị" />
        </LView>
        <Nut className="content-stretch flex gap-[8px] h-[48px] items-center justify-center px-[var(--khoảng-cách\/24,24px)] relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0" loi="Chữ" nhan="Thêm chủ đề" />
      </LView><LView className="bg-[var(--nền\/thẻ,white)] content-stretch flex gap-[12px] items-center overflow-clip p-[var(--khoảng-cách\/16,16px)] relative rounded-[var(--bo-góc\/16,16px)] shadow-[0px_4px_12px_0px_#111c2d0f,0px_1px_3px_0px_#111c2d0f] shrink-0 w-full" node="52:297" name="Nhắc lịch ôn">
        <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex items-center justify-center overflow-clip relative rounded-[var(--bo-góc\/tròn,9999px)] shrink-0 size-[40px]" node="52:298" name="Ô biểu tượng">
          <LView className="relative shrink-0 size-[20px]" node="52:327" name="bell">
            <LImage alt="" className="absolute block inset-0 max-w-none size-full" src={learningMoreAssets["7eeb773fcfcdf2ea.svg"]} />
          </LView>
        </LView>
        <LView className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px not-italic overflow-clip relative" node="52:299" name="Văn bản">
          <LText className="font-['Be_Vietnam_Pro:Bold'] leading-[20px] relative shrink-0 text-[14px] text-[color:var(--chữ\/chính,#111c2d)] w-full" node="52:300">
            Nhắc lịch ôn
          </LText>
          <LText className="font-['Be_Vietnam_Pro:Regular'] leading-[18px] relative shrink-0 text-[13px] text-[color:var(--chữ\/phụ,#434655)] w-full" node="52:301">
            Mỗi ngày lúc 20:00
          </LText>
        </LView>
        <LView className="content-stretch flex h-[48px] items-center justify-center overflow-clip relative shrink-0 w-[52px]" node="52:302" name="Vùng chạm công tắc" action={true} label="">
          <CongTc className="h-[32px] relative shrink-0 w-[52px]" />
        </LView>
      </LView><LView className="  content-stretch flex flex-col items-start  pb-[var(--khoảng-cách\/16,16px)]  relative w-full mt-[16px]" node="52:431" name="Thanh hành động">
        <LView className="absolute bg-[var(--nền\/thẻ,white)] inset-[0_0_28px_0] opacity-90" node="I52:431;43:1941" name="Nền" />
        <LView className="absolute bg-[var(--viền\/trang-trí,#c3c6d7)] h-px left-0 right-0 top-0" node="I52:431;43:1942" name="Đường chia" />
        <LView className="content-stretch flex gap-[var(--khoảng-cách\/12,12px)] h-[72px] items-center overflow-clip  py-[var(--khoảng-cách\/12,12px)] relative shrink-0 w-full" node="I52:431;43:1943" name="Hàng nút">
          <LView className="bg-[var(--nền\/phụ-2,#e7eeff)] content-stretch flex flex-[1_0_0] gap-[8px] h-[48px] items-center justify-center min-w-px px-[var(--khoảng-cách\/24,24px)] relative rounded-[var(--bo-góc\/tròn,9999px)]" node="I52:431;43:1944" name="Nút phụ" action={true} label="Giữ lịch cũ">
            <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--chính\/mặc-định,#004cdc)] whitespace-nowrap" node="I52:431;43:1944;41:1707">
              Giữ lịch cũ
            </LText>
          </LView>
          <LView className="bg-[var(--chính\/mặc-định,#004cdc)] content-stretch flex flex-[1_0_0] gap-[8px] h-[48px] items-center justify-center min-w-px px-[var(--khoảng-cách\/24,24px)] relative rounded-[var(--bo-góc\/tròn,9999px)]" node="I52:431;43:1946" name="Nút chính" action={true} label="Áp dụng kế hoạch">
            <LText className="[word-break:break-word] font-['Be_Vietnam_Pro:SemiBold'] leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--chữ\/trên-nền-màu,white)] whitespace-nowrap" node="I52:431;43:1946;41:1705">
              Áp dụng kế hoạch
            </LText>
          </LView>
        </LView>
      </LView></LView>;
}
