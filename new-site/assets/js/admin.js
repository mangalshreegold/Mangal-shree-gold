(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  // Mobile sidebar
  const side = $('#side'); const ov = $('#overlay');
  const toggle = (open) => { side && side.classList.toggle('open', open); ov && ov.classList.toggle('open', open); };
  $('#burger') && $('#burger').addEventListener('click', () => toggle(true));
  ov && ov.addEventListener('click', () => toggle(false));

  // Confirm before delete
  $$('form[data-confirm]').forEach((f) => f.addEventListener('submit', (e) => { if (!window.confirm(f.dataset.confirm)) e.preventDefault(); }));

  // Auto slug
  const titleIn = $('[data-slug-source]'); const slugIn = $('[data-slug-target]');
  if (titleIn && slugIn) {
    let touched = !!slugIn.value;
    slugIn.addEventListener('input', () => { touched = true; });
    titleIn.addEventListener('input', () => { if (!touched) slugIn.value = titleIn.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); });
  }

  // Image drop zones with live previews
  $$('.drop').forEach((drop) => {
    const input = $('input[type=file]', drop);
    const target = document.getElementById(drop.dataset.preview);
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.add('over')));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('over')));
    input.addEventListener('change', () => {
      if (!target) return;
      $$('.pv.new', target).forEach((n) => n.remove());
      Array.from(input.files).forEach((file) => {
        const div = document.createElement('div');
        div.className = 'pv new';
        const img = document.createElement('img');
        img.src = URL.createObjectURL(file);
        div.appendChild(img);
        target.appendChild(div);
      });
      const label = $('.drop-label', drop);
      if (label) label.textContent = input.files.length + ' new image(s) selected';
    });
  });

  // Existing product images: remove + drag to reorder
  $$('.previews[data-sortable]').forEach((box) => {
    box.addEventListener('click', (e) => {
      if (e.target.matches('[data-remove]')) { e.preventDefault(); e.target.closest('.pv').remove(); markCover(); }
    });
    let dragging = null;
    box.addEventListener('dragstart', (e) => { dragging = e.target.closest('.pv'); });
    box.addEventListener('dragover', (e) => {
      e.preventDefault();
      const over = e.target.closest('.pv');
      if (!dragging || !over || over === dragging || over.classList.contains('new')) return;
      const r = over.getBoundingClientRect();
      box.insertBefore(dragging, (e.clientX - r.left) > r.width / 2 ? over.nextSibling : over);
    });
    box.addEventListener('drop', () => { dragging = null; markCover(); });
    function markCover() { $$('.cover', box).forEach((c) => c.remove()); const first = $('.pv:not(.new)', box); if (first) { const s = document.createElement('span'); s.className = 'cover'; s.textContent = 'COVER'; first.appendChild(s); } }
  });

  // Rich text editors (Quill)
  if (window.Quill) {
    $$('[data-editor]').forEach((holder) => {
      const hidden = document.getElementById(holder.dataset.editor);
      const q = new Quill(holder, {
        theme: 'snow',
        placeholder: holder.dataset.placeholder || 'Write here…',
        modules: {
          toolbar: {
            container: [[{ header: [2, 3, false] }], ['bold', 'italic', 'underline'], [{ list: 'ordered' }, { list: 'bullet' }], ['blockquote', 'link', 'image', 'video'], [{ align: [] }], ['clean']],
            handlers: {
              image: () => {
                const inp = document.createElement('input');
                inp.type = 'file'; inp.accept = 'image/*';
                inp.onchange = async () => {
                  const fd = new FormData(); fd.append('image', inp.files[0]);
                  const res = await fetch((window.ADMIN_URL || '/admin') + '/upload-image?_csrf=' + encodeURIComponent(window.CSRF), { method: 'POST', body: fd });
                  const data = await res.json();
                  if (data.url) { const r = q.getSelection(true); q.insertEmbed(r.index, 'image', data.url); }
                  else alert(data.error || 'Upload failed');
                };
                inp.click();
              },
            },
          },
        },
      });
      if (hidden.value) q.clipboard.dangerouslyPasteHTML(hidden.value, 'silent');
      holder.closest('form').addEventListener('submit', () => { hidden.value = q.getLength() <= 1 ? '' : q.root.innerHTML.replace(/<span class="ql-ui"[^>]*><\/span>/g, ''); });
    });
  }
})();
