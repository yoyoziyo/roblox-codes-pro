export function validWebp(bytes){
  if(bytes.length<30||bytes.length>1_000_000||bytes.toString("ascii",0,4)!=="RIFF"||
    bytes.readUInt32LE(4)!==bytes.length-8||bytes.toString("ascii",8,12)!=="WEBP")return false;
  let image=false,offset=12;
  while(offset+8<=bytes.length){
    const type=bytes.toString("ascii",offset,offset+4),size=bytes.readUInt32LE(offset+4);
    offset+=8;
    if(offset+size>bytes.length||!["VP8 ","VP8X","ALPH","VP8L","ICCP","EXIF","XMP "].includes(type))return false;
    if(type==="VP8 "||type==="VP8L"){
      if(image||size<10)return false;
      image=true;
    }
    offset+=size+(size%2);
  }
  return image&&offset===bytes.length;
}
