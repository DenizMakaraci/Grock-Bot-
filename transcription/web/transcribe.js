const form = document.querySelector('form');
const message = document.querySelector('[role=status]');
const output = document.querySelector('pre');
const button = document.querySelector('button');
form.onsubmit = async event => {
  event.preventDefault();
  const data = new FormData(form);
  if (data.get('transcript').trim() || !data.get('file').name) data.delete('file');
  button.disabled = true;
  message.textContent = 'Processing…';
  output.textContent = '';
  try {
    const response = await fetch('/api/transcribe', {method:'POST', body:data});
    const result = await response.json();
    if (!response.ok) throw new Error(result.detail);
    output.textContent = JSON.stringify(result, null, 2);
    message.textContent = 'Ready. Check the transcript against your recording.';
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
  }
};
