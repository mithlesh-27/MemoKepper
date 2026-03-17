import React, { useState, useEffect } from "react";
import {
View,
TextInput,
Text,
TouchableOpacity,
StyleSheet,
ScrollView,
KeyboardAvoidingView,
Platform,
Image,
Modal,
ToastAndroid,
Alert,
BackHandler,
Share
} from "react-native";

import { launchImageLibrary, launchCamera } from "react-native-image-picker";
import { saveNote, deleteNote } from "../storage/storage";
import { formatDate } from "../utils/dateFormatter";

export default function NoteEditorScreen({ route, navigation }) {

const note = route?.params?.note ?? null;

const createdAt = note?.createdAt ?? Date.now();

/* ---------- STATES ---------- */

const [title,setTitle] = useState(note?.title ?? "");
const [pinned,setPinned] = useState(note?.pinned ?? false);

const [blocks,setBlocks] = useState(
note?.blocks ?? [{type:"text",content:""}]
);

const [menuVisible,setMenuVisible] = useState(false);
const [imageViewer,setImageViewer] = useState(null);
const [saveStatus,setSaveStatus] = useState("Saved");

/* ---------- BACK HANDLER ---------- */

useEffect(()=>{

const backAction=()=>{
handleSave(false);
return false;
};

const handler = BackHandler.addEventListener(
"hardwareBackPress",
backAction
);

return ()=>handler.remove();

},[title,blocks,pinned]);

/* ---------- TEXT UPDATE ---------- */

const updateText=(text,index)=>{

setSaveStatus("Editing...");

setBlocks(prev=>{
const updated=[...prev];
updated[index]={...updated[index],content:text};
return updated;
});

};

/* ---------- IMAGE ---------- */

const insertImage=(index)=>{

launchImageLibrary(
{mediaType:"photo",quality:0.8},
(res)=>{

if(res.didCancel || !res.assets?.length) return;

const uri=res.assets[0].uri;

setBlocks(prev=>{
const updated=[...prev];
updated.splice(index+1,0,{type:"image",uri});
updated.splice(index+2,0,{type:"text",content:""});
return updated;
});

ToastAndroid.show("Image added",ToastAndroid.SHORT);

}
);

};

/* ---------- CAMERA ---------- */

const insertCamera=(index)=>{

launchCamera(
{mediaType:"photo",quality:0.8},
(res)=>{

if(res.didCancel || !res.assets?.length) return;

const uri=res.assets[0].uri;

setBlocks(prev=>{
const updated=[...prev];
updated.splice(index+1,0,{type:"image",uri});
updated.splice(index+2,0,{type:"text",content:""});
return updated;
});

ToastAndroid.show("Photo added",ToastAndroid.SHORT);

}
);

};

/* ---------- CHECKLIST ---------- */

const insertChecklist=(index)=>{

setBlocks(prev=>{
const updated=[...prev];
updated.splice(index+1,0,{
type:"check",
text:"",
checked:false
});
return updated;
});

};

const toggleCheck=(index)=>{

setBlocks(prev=>{
const updated=[...prev];
updated[index]={...updated[index],checked:!updated[index].checked};
return updated;
});

};

const updateCheckText=(text,index)=>{

setBlocks(prev=>{
const updated=[...prev];
updated[index]={...updated[index],text};
return updated;
});

};

const removeChecklist=(index)=>{

setBlocks(prev=>{
const updated=prev.filter((_,i)=>i!==index);
return updated.length ? updated : [{type:"text",content:""}];
});

};

/* ---------- REMOVE BLOCK ---------- */

const removeBlock=(index)=>{

setBlocks(prev=>{
const updated=prev.filter((_,i)=>i!==index);
return updated.length ? updated : [{type:"text",content:""}];
});

};

/* ---------- ADD TEXT ---------- */

const addTextBlock=()=>{
setBlocks(prev=>[...prev,{type:"text",content:""}]);
};

/* ---------- SAVE ---------- */

const handleSave=async(showToast=true)=>{

const cleanedBlocks=blocks.filter(block=>{

if(block.type==="text"){
return block.content?.trim();
}

if(block.type==="check"){
return block.text?.trim();
}

return true;

});

await saveNote({
id:note?.id ?? Date.now().toString(),
title,
pinned,
blocks:cleanedBlocks,
createdAt,
updatedAt:Date.now()
});

setSaveStatus("Saved");

if(showToast){
ToastAndroid.show("Note saved",ToastAndroid.SHORT);
}

};

/* ---------- DELETE ---------- */

const handleDelete=async()=>{

if(!note) return;

await deleteNote(note.id);

navigation.goBack();

};

/* ---------- SHARE ---------- */

const handleShare=async()=>{

let textContent = title+"\n\n";

blocks.forEach(b=>{
if(b.type==="text") textContent+=b.content+"\n";
if(b.type==="check") textContent+=(b.checked?"☑ ":"☐ ")+b.text+"\n";
});

try{
await Share.share({message:textContent});
}catch(e){
console.log(e);
}

};

/* ---------- IMAGE LONG PRESS ---------- */

const handleLongPressImage=(index)=>{

Alert.alert(
"Remove Image",
"Do you want to remove this image?",
[
{ text:"Cancel",style:"cancel"},
{ text:"Remove",style:"destructive",onPress:()=>removeBlock(index)}
]
);

};

/* ---------- MENU ---------- */

const menuAction=(action)=>{

setMenuVisible(false);

if(action==="delete"){
handleDelete();
}

};

/* ---------- UI ---------- */

return(

<KeyboardAvoidingView
style={{flex:1}}
behavior={Platform.OS==="ios"?"padding":undefined}
>

{/* IMAGE VIEWER */}

<Modal visible={!!imageViewer} transparent>

<TouchableOpacity
style={styles.imageViewer}
onPress={()=>setImageViewer(null)}
>

<Image
source={{uri:imageViewer}}
style={styles.viewerImage}
/>

</TouchableOpacity>

</Modal>

{/* MENU */}

{menuVisible &&(

<View style={styles.menu}>

{["Reminder","Add to desktop","Move note","Delete"].map((item,i)=>(
<TouchableOpacity
key={i}
style={styles.menuItem}
onPress={()=>menuAction(item.toLowerCase())}
>
<Text>{item}</Text>
</TouchableOpacity>
))}

</View>

)}

<View style={{flex:1}}>

{/* HEADER */}

<View style={styles.header}>

<TouchableOpacity onPress={()=>navigation.goBack()}>
<Text style={styles.backBtn}>←</Text>
</TouchableOpacity>

<View style={{flexDirection:"row",alignItems:"center"}}>

<Text style={styles.saveIndicator}>{saveStatus}</Text>

<TouchableOpacity onPress={()=>setPinned(p=>!p)}>
<Text style={[styles.pin,pinned && styles.pinActive]}>
📌
</Text>
</TouchableOpacity>

<TouchableOpacity onPress={handleShare}>
<Text style={styles.headerIcon}>🔗</Text>
</TouchableOpacity>

<TouchableOpacity onPress={()=>setMenuVisible(v=>!v)}>
<Text style={styles.headerIcon}>⋮</Text>
</TouchableOpacity>

</View>

</View>

{/* CONTENT */}

<ScrollView
style={styles.container}
keyboardShouldPersistTaps="handled"
>

<TextInput
placeholder="Title"
placeholderTextColor="#888"
value={title}
onChangeText={setTitle}
style={styles.title}
/>

{blocks.map((block,index)=>{

if(block.type==="text"){

return(
<TextInput
key={index}
placeholder="Write something..."
placeholderTextColor="#888"
value={block.content}
multiline
onChangeText={(text)=>updateText(text,index)}
style={styles.content}
/>
);

}

if(block.type==="image"){

return(
<TouchableOpacity
key={index}
onPress={()=>setImageViewer(block.uri)}
onLongPress={()=>handleLongPressImage(index)}
style={styles.imageBlock}
>
<Image source={{uri:block.uri}} style={styles.image}/>
</TouchableOpacity>
);

}

if(block.type==="check"){

return(
<View key={index} style={styles.checkRow}>

<TouchableOpacity onPress={()=>toggleCheck(index)}>
<Text style={styles.checkbox}>
{block.checked?"☑":"☐"}
</Text>
</TouchableOpacity>

<TextInput
placeholder="Checklist item"
placeholderTextColor="#888"
value={block.text}
onChangeText={(text)=>updateCheckText(text,index)}
style={[
styles.checkInput,
block.checked && styles.checked
]}
/>

<TouchableOpacity onPress={()=>removeChecklist(index)}>
<Text style={{color:"red",marginLeft:6}}>✕</Text>
</TouchableOpacity>

</View>
);

}

})}

<Text style={styles.meta}>
Created: {formatDate(createdAt)}
</Text>

</ScrollView>

{/* TOOLBAR */}

<View style={styles.toolbar}>

<TouchableOpacity onPress={addTextBlock}>
<Text style={styles.tool}>✏ Text</Text>
</TouchableOpacity>

<TouchableOpacity onPress={()=>insertImage(blocks.length-1)}>
<Text style={styles.tool}>🖼 Image</Text>
</TouchableOpacity>

<TouchableOpacity onPress={()=>insertCamera(blocks.length-1)}>
<Text style={styles.tool}>📷 Camera</Text>
</TouchableOpacity>

<TouchableOpacity onPress={()=>insertChecklist(blocks.length-1)}>
<Text style={styles.tool}>☑ Checklist</Text>
</TouchableOpacity>

</View>

<View style={styles.footer}>
<TouchableOpacity
style={styles.saveBtn}
onPress={()=>handleSave()}
>
<Text style={styles.saveText}>Save</Text>
</TouchableOpacity>
</View>

</View>

</KeyboardAvoidingView>

);

}

const styles=StyleSheet.create({

header:{
flexDirection:"row",
justifyContent:"space-between",
alignItems:"center",
padding:12,
borderBottomWidth:1,
borderColor:"#eee"
},

headerIcon:{
fontSize:20,
marginLeft:15
},

saveIndicator:{
fontSize:12,
color:"#999",
marginRight:10
},

backBtn:{fontSize:26},

pin:{fontSize:18,color:"#aaa"},

pinActive:{color:"#FFD700"},

container:{flex:1,padding:16},

title:{
fontSize:22,
fontWeight:"bold",
marginBottom:12,
color:"#000"
},

content:{
fontSize:16,
minHeight:60,
marginVertical:4,
color:"#000"
},

imageBlock:{marginVertical:8},

image:{
width:"100%",
height:220,
borderRadius:10
},

checkRow:{
flexDirection:"row",
alignItems:"center",
marginVertical:4
},

checkbox:{
fontSize:22,
marginRight:8
},

checkInput:{
flex:1,
fontSize:16,
color:"#000"
},

checked:{
textDecorationLine:"line-through",
color:"#888"
},

toolbar:{
flexDirection:"row",
justifyContent:"space-around",
padding:10,
borderTopWidth:1,
borderColor:"#eee"
},

tool:{
fontSize:18,
color:"#555"
},

footer:{padding:10},

saveBtn:{
backgroundColor:"#1e90ff",
padding:12,
borderRadius:8,
alignItems:"center"
},

saveText:{
color:"#fff",
fontWeight:"bold"
},

meta:{
marginTop:20,
color:"#777"
},

imageViewer:{
flex:1,
backgroundColor:"rgba(0,0,0,0.9)",
justifyContent:"center"
},

viewerImage:{
width:"100%",
height:"80%",
resizeMode:"contain"
},

menu:{
position:"absolute",
top:60,
right:10,
backgroundColor:"#fff",
padding:10,
borderRadius:8,
elevation:5,
zIndex:999
},

menuItem:{paddingVertical:8}

});