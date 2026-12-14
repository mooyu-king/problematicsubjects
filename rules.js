export const days=[3,4,5,6,6]
export const skills=['Show Tits','Smell Pussy','Show Ass','Cunni','Titjob','Blowjob','69','Doggy','Missionary','On Desk','Anal','On Mouth']
export const people=[
 ['Jack',8,[0,4,9]],['Noby',6,[1,3,11]],['Liam',9,[7,8,10]],
 ['Carl',11,[1,3]],['Gary',10,[2,7]],['Steve',5,[4,7,10]]
]
export const cost=id=>20+8*Math.floor(id/3)
export function project({points,day,visitor,left}){
 if(![points,day,visitor,left].every(Number.isInteger)||day<1||day>5||points<0||points>960||points%5||visitor<1||visitor>days[day-1]||left<0||left>days[day-1]-visitor+1)return null
 const past=days.slice(0,day-1).reduce((n,d)=>n+d,0)+visitor-1
 if(points>past*40)return null
 const turns=days.slice(day).reduce((n,d)=>n+d,0)+left
 const gap=Math.max(0,500-points)
 return {turns,gap,max:points+turns*40,average:turns?Math.ceil(10*gap/turns)/10:null}
}
