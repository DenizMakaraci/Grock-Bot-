const $ = id => document.getElementById(id);
const file = $('file'), start = $('extract'), demo = $('demo');
file.onchange = () => { start.disabled = !file.files.length; };
async function run(sample) {
  const media = file.files[0];
  if (!sample && media.size > 100000000) {
    $('status').textContent = 'Choose a file under 100 MB.';
    return;
  }
  file.disabled = start.disabled = demo.disabled = true;
  $('status').textContent = 'Preparing transcript and skill…';
  $('results').hidden = true;
  try {
    const response = sample ? await fetch('/api/demo') : await fetch('/api/extract', {
      method: 'POST', headers: {'X-Reel-Client':'web'}, body: media
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail);
    $('transcript').value = data.transcript;
    $('skill').value = data.skill;
    $('saveSkill').disabled = !data.skill;
    $('results').hidden = false;
    $('status').textContent = data.notice || (sample ? 'Sample only · No upload or API call.' :
      'Review the draft for accuracy and unsafe instructions before installing.');
  } catch (error) {
    $('status').textContent = error.message;
  } finally {
    file.disabled = demo.disabled = false;
    start.disabled = !file.files.length;
  }
}
demo.onclick = () => run(true);
start.onclick = () => run(false);
function download(id, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([$(id).value], {type:'text/plain;charset=utf-8'}));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
$('saveText').onclick = () => download('transcript','transcript.txt');
$('saveSkill').onclick = () => download('skill','SKILL.md');
