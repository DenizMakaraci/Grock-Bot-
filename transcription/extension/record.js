const start = document.querySelector('#start'), stop = document.querySelector('#stop');
const message = document.querySelector('#message');
start.onclick = async () => {
  start.disabled = true;
  let stream;
  try {
    stream = await navigator.mediaDevices.getDisplayMedia({
      video:{displaySurface:'browser'}, audio:true, monitorTypeSurfaces:'exclude'
    });
    const video = stream.getVideoTracks()[0];
    const audio = stream.getAudioTracks()[0];
    if (!audio || video.getSettings().displaySurface !== 'browser')
      throw new Error('Choose a browser tab and enable tab audio.');
    const recorder = new MediaRecorder(new MediaStream([audio]), {mimeType:'audio/webm'});
    const chunks = [];
    recorder.ondataavailable = event => chunks.push(event.data);
    const finish = () => {
      if (recorder.state === 'recording') recorder.stop();
    };
    stop.onclick = video.onended = audio.onended = finish;
    let timer;
    recorder.onstop = () => {
      clearTimeout(timer);
      stream.getTracks().forEach(track => track.stop());
      const link = document.createElement('a');
      link.download = 'tutorial.webm';
      link.href = URL.createObjectURL(new Blob(chunks, {type:'audio/webm'}));
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      message.textContent = 'Recording stopped. Choose the saved WebM in the local app.';
      document.title = 'Reel to Skill · Recorder';
      start.disabled = false;
      stop.disabled = true;
    };
    recorder.start(1000);
    timer = setTimeout(finish, 600000);
    stop.disabled = false;
    document.title = '● Recording · Reel to Skill';
    message.textContent = '● Recording audio. Keep this page open.';
  } catch (error) {
    stream?.getTracks().forEach(track => track.stop());
    message.textContent = error.message;
    start.disabled = false;
  }
};
