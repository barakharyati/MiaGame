// Only an intent label can reach the game. Calculations stay deterministic.
let model
self.onmessage=async ({data})=>{
 try{
  if(!model){
   const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js')
   env.allowLocalModels=false
   env.backends.onnx.wasm.numThreads=1
   model=await pipeline('text-generation','onnx-community/Qwen3-0.6B-ONNX',{
    revision:'79346d370dfae34801d26993fda9ae2372900fd0',dtype:'q4',device:'wasm',
    progress_callback:p=>{if(p.status==='progress'&&p.file.endsWith('.onnx'))postMessage({percent:Math.floor(p.progress)})}
   })
   postMessage({ready:true})
   return
  }
  const messages=[
   {role:'system',content:'Classify the Hebrew math request. Output one word only: HINT for a clue, RULE for a definition or general concept, SOLVE for an answer or explanation of the current exercise.'},
   {role:'user',content:data.text+' /no_think'}]
  const prompt=model.tokenizer.apply_chat_template(messages,{tokenize:false,add_generation_prompt:true,enable_thinking:false})
  const [result]=await model(prompt,{max_new_tokens:12,do_sample:false,return_full_text:false})
  postMessage({id:data.id,label:result.generated_text.match(/HINT|RULE|SOLVE/i)?.[0].toUpperCase()})
 }catch{postMessage({error:true})}
}
