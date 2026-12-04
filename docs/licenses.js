const response = await fetch('./licenses/face-beautifier-MIT-LICENSE');
document.querySelector('#donor-license').textContent = await response.text();
