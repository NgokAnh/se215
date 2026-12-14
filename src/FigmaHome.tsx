import React from 'react';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = { name: string; tasks: any[]; events: any[]; go: (screen: string) => void; toggleTask: (id: number) => void };

// Composition from Page 1 / 05. Trang chủ "Hôm nay" (1:66).
export default function FigmaHome({ name, tasks, events, go, toggleTask }: Props) {
  const today = events.filter(item => item.day === 'Hôm nay');
  const pending = tasks.filter(item => !item.done).slice(0, 2);
  return <View>
    <View style={s.header}>
      <Pressable accessibilityLabel="Mở hồ sơ" onPress={() => go('profile')} style={s.avatar}><Image source={require('../assets/figma/home/af23a5ef364fb8a1.png')} style={{width:44,height:44,borderRadius:22}} /></Pressable>
      <View style={s.flex}><Text style={s.name}>{name}</Text><Text style={s.caption}>Sinh viên · UIT</Text></View>
      <Pressable accessibilityLabel="Thông báo" onPress={() => go('notifications')} style={s.bell}><Image source={require('../assets/figma/home/990bd54202c41d5f.svg')} style={{width:14.667,height:18.333}} /><View style={s.unread} /></Pressable>
    </View>
    <Text style={s.greeting}>Chào bạn!</Text>
    <Text style={s.intro}>Hôm nay là một ngày tuyệt vời để tiến gần hơn đến mục tiêu của bạn! ✨</Text>
    <Pressable onPress={() => go('assistant')} style={s.assistant} accessibilityRole="button">
      <View style={s.robot}><Image source={require('../assets/figma/home/4d2672badcea881a.svg')} style={{width:40,height:40}} /></View>
      <View style={s.flex}><Text style={s.bannerTitle}>Bạn muốn hỏi gì hôm nay?</Text><Text style={s.caption}>Trợ lý AI sẵn sàng hỗ trợ</Text></View>
      <View style={s.arrow}><Image source={require('../assets/figma/home/2883bd99ab993e3e.svg')} style={{width:13.333,height:13.333}} /></View>
    </Pressable>
    <View style={s.shortcuts}>{[['calendar','Lịch học','calendar'],['task','Nhiệm vụ','tasks'],['event','Sự kiện','p2-events'],['opportunity','Cơ hội','p2-career-goals']].map(([icon,label,route]) => <Pressable key={route} onPress={() => go(route)} style={s.shortcut}><View style={s.shortcutIcon}><DesignIcon name={icon} /></View><Text style={s.shortcutLabel}>{label}</Text></Pressable>)}</View>
    <Section title="Hôm nay" onPress={() => go('calendar')} />
    {today.length ? today.map((item, index) => <Pressable key={item.id} onPress={() => go('calendar')} style={s.event}>
      <View style={[s.stripe,{ backgroundColor: index % 3 === 2 ? '#DF45A7' : '#004CDC' }]} />
      <View style={{width:110}}><Text style={s.caption}>{item.time}</Text><Text style={s.eventTitle}>{item.title}</Text><Text style={s.caption}>{item.subject}{item.subject.includes('UIT') ? '' : ' · UIT'}</Text></View>
      <View style={[s.tag,item.group&&{backgroundColor:'#FDF2F8'}]}><Text style={[s.tagText,item.group&&{color:'#D02370'}]}>{item.group ? 'Nhóm' : item.registered ? 'Sự kiện' : 'Học'}</Text></View>
    </Pressable>) : <View style={s.empty}><Text style={s.eventTitle}>Hôm nay chưa có lịch học</Text><Text style={s.caption}>Thêm lịch học đầu tiên để bắt đầu.</Text><Pressable onPress={() => go('event-new')}><Text style={s.link}>＋ Thêm lịch học</Text></Pressable></View>}
    <Section title="Sắp đến hạn" onPress={() => go('tasks')} />
    {pending.length ? pending.map((item,index) => <View key={item.id} style={s.task}>
      <Pressable accessibilityLabel={`Hoàn thành ${item.title}`} accessibilityRole="checkbox" accessibilityState={{checked:item.done}} onPress={() => toggleTask(item.id)} style={s.checkbox} />
      <View style={s.flex}><Text style={s.caption}>{item.subject} · Bài tập</Text><Pressable onPress={() => go('tasks')}><Text style={s.eventTitle}>{item.title}</Text></Pressable><View style={{flexDirection:'row',gap:4}}><DesignIcon name="clock" /><Text style={[s.deadline,s.flex]}>{item.due}</Text></View><View style={{flexDirection:'row',gap:4}}><DesignIcon name="spark" /><Text style={[s.aiNote,s.flex]}>AI đề xuất: làm phần kết quả trước</Text></View></View>
      <View style={[s.tag,index === 0 && s.urgent,{flexDirection:'row',gap:4}]}><DesignIcon name={index === 0 ? 'urgent' : 'progress'} /><Text style={[s.tagText,index === 0 && s.urgentText]}>{index === 0 ? 'Gấp' : 'Đang làm'}</Text></View>
    </View>) : <View style={s.empty}><Text style={s.eventTitle}>Bạn đã hoàn thành mọi việc!</Text><Text style={s.caption}>Các nhiệm vụ sắp đến hạn sẽ hiển thị tại đây.</Text></View>}
    <Text style={s.sample}>Dữ liệu mẫu</Text>
  </View>;
}
function Section({title,onPress}:{title:string;onPress:()=>void}) { return <View style={s.section}><Text style={s.sectionTitle}>{title}</Text><Pressable onPress={onPress} hitSlop={8}><Text style={s.link}>Xem tất cả ›</Text></Pressable></View>; }
const rawStyles = {
  flex:{flex:1},header:{flexDirection:'row',alignItems:'center',gap:12,marginBottom:22},avatar:{width:44,height:44,borderRadius:22,backgroundColor:'#E5E7FF',alignItems:'center',justifyContent:'center'},avatarText:{fontSize:20,fontWeight:'700',color:'#004CDC'},name:{fontSize:16,fontWeight:'700',color:'#111C2D'},caption:{fontSize:12,lineHeight:18,color:'#434655'},bell:{width:40,height:40,borderRadius:20,backgroundColor:'#FFF',alignItems:'center',justifyContent:'center'},bellShape:{width:14,height:16,borderRadius:7,borderWidth:1.5,borderColor:'#35405B',borderBottomLeftRadius:2,borderBottomRightRadius:2},bellFoot:{width:5,height:2,backgroundColor:'#35405B',marginTop:2,borderRadius:2},unread:{position:'absolute',width:5,height:5,borderRadius:3,backgroundColor:'#004CDC',top:8,right:10},greeting:{fontSize:26,lineHeight:39,fontWeight:'700',letterSpacing:-0.65,color:'#111C2D'},intro:{fontSize:14,lineHeight:19.25,color:'#434655',marginTop:6,marginBottom:20},assistant:{flexDirection:'row',alignItems:'center',gap:14,padding:16,borderRadius:22,backgroundColor:'#DCE1FF',marginBottom:20},robot:{width:56,height:56,borderRadius:16,backgroundColor:'#EAF6FF',borderWidth:1,borderColor:'#91ADEB',alignItems:'center',justifyContent:'center'},robotFace:{width:31,height:24,borderRadius:12,borderWidth:2,borderColor:'#3877B7',alignItems:'center',justifyContent:'center'},robotEyes:{color:'#3877B7',fontSize:21,lineHeight:21,letterSpacing:3},bannerTitle:{fontSize:14,fontWeight:'700',color:'#111C2D',marginBottom:4},arrow:{width:40,height:40,borderRadius:20,backgroundColor:'#004CDC',alignItems:'center',justifyContent:'center'},arrowText:{fontSize:22,color:'#FFF'},shortcuts:{flexDirection:'row',gap:12},shortcut:{flex:1,backgroundColor:'#FFF',paddingVertical:12,borderRadius:16,alignItems:'center',gap:8},shortcutIcon:{width:48,height:48,borderRadius:16,backgroundColor:'#F0F3FF',alignItems:'center',justifyContent:'center'},icon:{fontSize:22,color:'#004CDC'},shortcutLabel:{fontSize:12,fontWeight:'600',color:'#111C2D'},section:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:22,marginBottom:12},sectionTitle:{fontSize:17,fontWeight:'700',color:'#252B3B'},link:{fontSize:13,color:'#004CDC',fontWeight:'600',paddingVertical:6},event:{flexDirection:'row',alignItems:'center',gap:14,backgroundColor:'#FFF',borderRadius:16,padding:16,paddingLeft:24,minHeight:120,justifyContent:'space-between',marginBottom:12,overflow:'hidden'},stripe:{position:'absolute',left:0,top:0,bottom:0,width:6,borderRadius:3},eventTitle:{fontSize:14,lineHeight:20,fontWeight:'700',color:'#111C2D',marginVertical:3},tag:{backgroundColor:'#EEF0FF',borderRadius:16,paddingHorizontal:9,paddingVertical:4,alignSelf:'flex-start'},tagText:{fontSize:10,fontWeight:'600',color:'#004CDC'},task:{flexDirection:'row',gap:10,backgroundColor:'#FFF',borderRadius:16,padding:16,marginBottom:12,shadowColor:'#34405D',shadowOffset:{width:0,height:3},shadowOpacity:0.05,shadowRadius:5},checkbox:{width:24,height:24,borderWidth:2,borderColor:'#737687',borderRadius:8,marginTop:2},deadline:{fontSize:11,lineHeight:16,color:'#BA1A1A'},aiNote:{fontSize:11,lineHeight:16,color:'#712AE2',marginTop:4},urgent:{backgroundColor:'#FFDAD6'},urgentText:{color:'#93000A'},empty:{backgroundColor:'#FFF',borderRadius:16,padding:24},sample:{fontSize:10,color:'#69758B',textAlign:'center',marginTop:10}
};
const s = StyleSheet.create(Object.fromEntries(Object.entries(rawStyles).map(([key,value]) => [key,{...value,...('fontSize' in value ? {fontFamily: 'fontWeight' in value && Number(value.fontWeight)>=700 ? 'BeVietnamPro-Bold' : 'fontWeight' in value && Number(value.fontWeight)>=600 ? 'BeVietnamPro-SemiBold' : 'BeVietnamPro-Regular',fontWeight:undefined}: {})}])) as any);

const icons: Record<string, {source:any;width:number;height:number}> = {
 calendar:{source:require('../assets/figma/home/075aa68940473454.svg'),width:18,height:20},
 task:{source:require('../assets/figma/home/175ba6cc5ef615d4.svg'),width:20,height:20},
 event:{source:require('../assets/figma/home/7795aa2927b6090b.svg'),width:21.55,height:20.5},
 opportunity:{source:require('../assets/figma/home/7d70981c2a40dc70.svg'),width:15,height:20},
 clock:{source:require('../assets/figma/home/d6bb01aa43393eb3.svg'),width:16,height:16},
 spark:{source:require('../assets/figma/home/46d67fb12aa031de.svg'),width:16,height:16},
 urgent:{source:require('../assets/figma/home/f7581238992e0cae.svg'),width:16,height:16},
 progress:{source:require('../assets/figma/home/f8c4bd86c05ce198.svg'),width:16,height:16},
 home:{source:require('../assets/figma/home/a8032289d2616d53.svg'),width:24,height:24},
 learn:{source:require('../assets/figma/home/b71fd995224d34f1.svg'),width:24,height:24},
 community:{source:require('../assets/figma/home/befa3bae424f354d.svg'),width:24,height:24},
 profile:{source:require('../assets/figma/home/f257a1c5a8c4d3aa.svg'),width:24,height:24},
};
export function DesignIcon({name}:{name:string}) {const icon=icons[name];return icon ? <Image source={icon.source} style={{width:icon.width,height:icon.height}} contentFit="contain" /> : null;}
