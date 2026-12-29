import { Platform } from 'react-native';
const palette={ink:'#12100E',cream:'#F7F3E8',jade:'#2F6F5E',gold:'#C9A227',clay:'#B4553C',paper:'#FFFEFA',muted:'#777268',line:'#E8E1D2',mint:'#E4EFE9',softGold:'#F5EBC7',softClay:'#F5E4DE'};
const spacing={xs:4,sm:8,md:12,lg:16,xl:24,xxl:32,huge:48};
const radii={sm:10,md:16,lg:24,pill:999};
const type={caption:12,body:15,title:22,display:32};
const shadows={card:Platform.select({web:{boxShadow:'0 8px 28px rgba(18,16,14,0.07)'},default:{shadowColor:'#12100E',shadowOpacity:.08,shadowRadius:14,shadowOffset:{width:0,height:5},elevation:3}})};
export const theme={colors:palette,spacing,radii,type,shadows};
