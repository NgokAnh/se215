/** Native primitives used by the Learning screen layer trees. No DOM or Tailwind runtime. */
import React, { createContext, useContext, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { Image, type ImageSource, type ImageStyle } from 'expo-image';
type NativeStyle = ViewStyle & TextStyle;
const cache = new Map<string, NativeStyle>();
export function learningStyle(classes = ''): NativeStyle {
  if (cache.has(classes)) return cache.get(classes)!;
  const s: Record<string, unknown> = {};
  const value = (v: string): string | number => { v = v.replace(/^\[/,'').replace(/\]$/,'').replace(/\\/g,''); const match=v.match(/var\([^,]+,([^)]*)\)/); if(match) v=match[1]; if(v==='full') return '100%'; if(v==='px') return 1; if(v==='0')return 0; if (/^-?[\d.]+px$/.test(v))return parseFloat(v); if (/^-?[\d.]+$/.test(v))return parseFloat(v)*4;return v; };
  for(const c of classes.split(/\s+/)){
    const m=c.match(/^(.*?)\-\[(.*)\]$/); const k=m?.[1], v=m?value('['+m[2]+']'):undefined;
    if(c==='flex') s.flexDirection='row'; if(c==='flex-col')s.flexDirection='column';if(c==='flex-wrap')s.flexWrap='wrap';if(c==='flex-1'||c.startsWith('flex-[1_')){s.flexGrow=1;s.flexShrink=1;s.flexBasis=0;}if(c==='shrink-0')s.flexShrink=0;
    if(c==='absolute')s.position='absolute'; if(c==='relative')s.position='relative';if(c==='overflow-clip'||c==='overflow-hidden')s.overflow='hidden';
    const align:Record<string,string>={start:'flex-start',end:'flex-end',center:'center',stretch:'stretch',between:'space-between',around:'space-around'};
    if(c.startsWith('items-'))s.alignItems=align[c.slice(6)];if(c.startsWith('justify-'))s.justifyContent=align[c.slice(8)];if(c.startsWith('self-'))s.alignSelf=align[c.slice(5)];
    if(k==='bg')s.backgroundColor=v;if(k==='rounded')s.borderRadius=v;if(k==='rounded-t'){s.borderTopLeftRadius=v;s.borderTopRightRadius=v;}
    if(k==='text'){const raw=String(v).replace(/^color:/,'');if(raw.startsWith('#')||raw==='white'||raw==='black')s.color=raw;else if(typeof v==='number')s.fontSize=v;}
    if(k==='font'){const f=String(v);s.fontFamily=f.includes('Mono')?'monospace':`BeVietnamPro-${f.includes('SemiBold')?'SemiBold':f.includes('Bold')?'Bold':f.includes('Medium')?'Medium':'Regular'}`;}
    if(k==='leading'&&Number(v)>0)s.lineHeight=v;if(k==='tracking')s.letterSpacing=v;
    if(c==='text-center')s.textAlign='center';if(c==='text-right')s.textAlign='right';if(c==='italic')s.fontStyle='italic';if(c==='underline')s.textDecorationLine='underline';
    if(k==='gap'){const parts=String(m![2]).split('_');if(parts.length===2){s.rowGap=value(parts[0]);s.columnGap=value(parts[1]);}else s.gap=v;}
    const props:Record<string,string[]>={p:['padding'],px:['paddingHorizontal'],py:['paddingVertical'],pt:['paddingTop'],pb:['paddingBottom'],pl:['paddingLeft'],pr:['paddingRight'],m:['margin'],mx:['marginHorizontal'],my:['marginVertical'],mt:['marginTop'],mb:['marginBottom'],ml:['marginLeft'],mr:['marginRight'],w:['width'],h:['height'],size:['width','height'],'min-w':['minWidth'],'max-w':['maxWidth'],'min-h':['minHeight'],'max-h':['maxHeight'],top:['top'],bottom:['bottom'],left:['left'],right:['right'],inset:['top','bottom','left','right']};
    for(const [pre,keys]of Object.entries(props)){if(c.startsWith(pre+'-')){const raw=c.slice(pre.length+1); if(raw.startsWith('[')&&k!==pre)continue;const val=value(raw);if(typeof val==='number'||String(val).endsWith('%'))for(const key of keys)s[key]=val;}}
    if(k==='inset' && m![2].includes('_')){const parts=m![2].split('_');['top','right','bottom','left'].forEach((side,i)=>s[side]=value(parts[i]));}
    if(k==='rounded-tl')s.borderTopLeftRadius=v;if(k==='rounded-tr')s.borderTopRightRadius=v;
    if(k==='border'){if(String(v).startsWith('#'))s.borderColor=v;else s.borderWidth=v;}if(c==='border')s.borderWidth=1;if(c==='border-b')s.borderBottomWidth=1;
    if(c.startsWith('opacity-'))s.opacity=parseInt(c.slice(8))/100;
    if(k==='shadow'||k==='drop-shadow'){s.shadowColor='#111c2d';s.shadowOpacity=.06;s.shadowRadius=8;s.shadowOffset={width:0,height:2};s.elevation=1;}
  }
  if(typeof s.width==='number'&&s.width>=326)s.width='100%';
  cache.set(classes,s as NativeStyle);return s as NativeStyle;
}
const Typography=createContext<TextStyle>({fontFamily:'BeVietnamPro-Regular',fontSize:14,color:'#111c2d'});
const textKeys=['fontFamily','fontSize','fontStyle','fontWeight','lineHeight','letterSpacing','color','textAlign','textDecorationLine'] as const;
export type LearningInteraction = { onAction:(id:string,name:string,label:string)=>void; selected:Record<string,boolean>; text:Record<string,string>; hidden:Record<string,boolean>; replacements:Record<string,React.ReactNode>; };
export const LearningContext=createContext<LearningInteraction>({onAction:()=>{},selected:{},text:{},hidden:{},replacements:{}});
type Props={className?:string;children?:React.ReactNode;node?:string;name?:string;label?:string;action?:boolean;style?:NativeStyle;id?:string};
export function LView({className,children,node='',name='',label='',action=false,style}:Props){
 const typography=useContext(Typography), state=useContext(LearningContext);const parsed=learningStyle(className);const inherited={...typography};const box={...parsed};for(const key of textKeys){if(parsed[key]!==undefined)Object.assign(inherited,{[key]:parsed[key]});delete box[key];}
 if(state.hidden[node])return null;
 const content=state.replacements[node]??children;
 const active=state.selected[node];
 if(name==='Input'&&/Tìm kiếm|Hỏi UniBot/.test(label))return <TextInput accessibilityLabel={label} placeholder={label} placeholderTextColor="#777b8c" style={[box,inherited,{minWidth:0,flex:1,paddingVertical:8}]} onChangeText={v=>state.onAction(node,'search',v)}/>;
 const interaction=()=>state.onAction(node,name,label);
 let nativeStyle:ViewStyle={minWidth:0,maxWidth:'100%',...box,...style};
 // Text columns must shrink within horizontal cards, while fixed icon wrappers retain their geometry.
 if(nativeStyle.flexDirection==='column' && nativeStyle.width===undefined && nativeStyle.position!=='absolute')nativeStyle={...nativeStyle,flexShrink:1};
 if(className?.includes('font-') && nativeStyle.position!=='absolute')nativeStyle={...nativeStyle,flexShrink:1};
 const horizontal=/Horizontal Scroll|Segmented Filter Tabs$|Segmented Navigation Chips|Segmented Tab Navigation/.test(name);
 if(horizontal)return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{width:'100%'}} contentContainerStyle={{...nativeStyle,width:undefined,maxWidth:undefined,flexDirection:'row',flexShrink:0}}><Typography.Provider value={inherited}>{content}</Typography.Provider></ScrollView>;
 if(action)return <Typography.Provider value={inherited}><Pressable accessibilityRole="button" accessibilityLabel={label||name} accessibilityState={{selected:!!active}} onPress={interaction} style={({pressed})=>[nativeStyle,pressed&&{opacity:.7},active&&{backgroundColor:'#dce1ff',borderColor:'#004cdc',borderWidth:1}]}>{content}</Pressable></Typography.Provider>;
 return <Typography.Provider value={inherited}><View testID={node ? `learning-${node}` : undefined} style={nativeStyle}>{content}</View></Typography.Provider>;
}
export function LText({className,children,node='',name='',label='',action=false}:Props){const inherited=useContext(Typography), state=useContext(LearningContext);return <Text onPress={action?()=>state.onAction(node,name,label):undefined} style={[inherited,learningStyle(className),{flexShrink:1,maxWidth:'100%'}]}>{state.text[node]??children}</Text>;}
export function LImage({src,className}: {src:ImageSource;className?:string;alt?:string}){return <Image source={src} contentFit="contain" style={learningStyle(className) as StyleProp<ImageStyle>}/>;}
export function LearningToggle(){const [on,setOn]=useState(true);return <Pressable accessibilityRole="switch" accessibilityState={{checked:on}} accessibilityLabel="Nhắc lịch ôn" onPress={()=>setOn(!on)} style={{width:52,height:32,borderRadius:32,backgroundColor:on?'#004cdc':'#777b8c',padding:4,alignItems:on?'flex-end':'flex-start'}}><View style={{width:24,height:24,borderRadius:12,backgroundColor:'white'}}/></Pressable>}
