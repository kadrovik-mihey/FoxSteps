import manifest from './heart-index.json'

// Each range is one self-contained MP3. The second take is synthesized
// at a slower tempo, so playback never has to change the pitch.
const index: Record<string,(string | number)[]> = manifest
const cache = new Map<string,Promise<ArrayBuffer>>()
let context: AudioContext | undefined
let current: AudioBufferSourceNode | undefined
let trigger: HTMLElement | undefined
let sequence=0

function part(file:string){
  let pending=cache.get(file)
  if(!pending){
    pending=fetch('./heart/'+file+'.bin').then(response=>{
      if(!response.ok)throw Error('Missing audio')
      return response.arrayBuffer()
    }).catch(error=>{cache.delete(file);throw error})
    cache.set(file,pending)
  }
  return pending
}
export function stopVoice(){
  ++sequence
  if(current){
    current.onended=null
    current.stop()
    current.disconnect()
    current=undefined
  }
  trigger?.removeAttribute('data-speaking')
  trigger=undefined
}
export async function speak(text:string,slow=false,button?:HTMLElement){
  stopVoice()
  const key=sequence
  trigger=button
  button?.setAttribute('data-speaking','loading')
  let file=''
  try{
    const entry=index[text]
    if(!Array.isArray(entry))throw Error('Missing voice clip')
    file=String(entry[0])
    // Resume synchronously from the tap, before any network wait, for iOS.
    if(!context||context.state==='closed'){
      const Engine=window.AudioContext||(window as any).webkitAudioContext
      context=new Engine() as AudioContext
    }
    const audio=context
    const [bytes]=await Promise.all([part(file),audio.resume()])
    if(sequence!==key)return
    const start=Number(entry[slow?2:1]),end=Number(entry[slow?3:2])
    if(bytes.byteLength<end)throw Error('Incomplete voice clip')
    const decoded=await audio.decodeAudioData(bytes.slice(start,end))
    if(sequence!==key)return
    const source=audio.createBufferSource()
    current=source
    source.buffer=decoded
    source.connect(audio.destination)
    source.onended=()=>{
      source.disconnect()
      if(sequence===key){
        current=undefined
        trigger?.removeAttribute('data-speaking')
        trigger=undefined
      }
    }
    source.start()
    button?.setAttribute('data-speaking','playing')
  }catch{
    if(sequence!==key)return
    cache.delete(file)
    stopVoice()
    window.dispatchEvent(new Event('fox-audio-error'))
  }
}
