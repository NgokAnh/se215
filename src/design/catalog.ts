export const groups = {
 learning:['1:293','1:1419','1:1652','1:1765','1:6182','1:6486','1:6781','1:7018','1:7798','1:8086','1:8431','52:272'],
 career:['1:466','1:3660','1:4037','1:4415','1:5039','1:18715','2:2'],
 community:['1:1023','1:2538','1:2841','1:3055','1:3363','1:17897','52:648'],
 account:['1:1188','1:4676','1:5373','1:5685','1:5914','2:1508','52:733','1:1968'],
 assistant:['1:2','1:836','1:7270','1:2129','52:178','52:443','1:208','1:1877','1:2412'],
};
export const aliases:Record<string,string>={
 '':'1:66',home:'1:66',profile:'1:1968',notifications:'1:2129',assistant:'1:2',calendar:'1:293',tasks:'1:6182',library:'1:1419',search:'52:178',summary:'1:7270',quiz:'1:1765',explain:'1:7018',privacy:'1:5914',reminders:'1:4676','doc-upload':'1:1419','task-new':'1:6182','event-new':'1:293',
 'p2-events':'1:1023','p2-clubs':'1:3055','p2-career-goals':'1:4415','p2-skills':'1:3660','p2-skill-gap':'1:4037','p2-roadmap':'1:18715','p2-flashcards':'1:1652','p2-revision':'52:272','p2-day-plan':'52:443','p2-registrations':'52:648','p2-preferences':'1:4676','p2-mood':'1:5685','p2-health':'1:5373','p2-support':'52:733','p2-suggestions':'52:443','p3-checkin':'1:2841','p3-portfolio':'1:5039','p3-portfolio-preview':'2:2','p3-community':'1:17897','p3-match':'1:2538',
};
export const allScreens=['1:66','1:611',...Object.values(groups).flat()];
