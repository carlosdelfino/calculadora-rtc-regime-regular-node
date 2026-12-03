(() => {
  const container = document.querySelector('[data-article-pagination]');
  if (!container) return;

  const articles = Array.from(container.querySelectorAll('.rtc-article-card'));
  const controls = container.querySelector('[data-pagination-controls]');
  const navigation = container.querySelector('[data-pagination-navigation]');
  const pageSizeSelect = container.querySelector('#article-page-size');
  const summary = container.querySelector('[data-pagination-summary]');
  const pageLabel = container.querySelector('[data-pagination-page]');
  const previous = container.querySelector('[data-pagination-previous]');
  const next = container.querySelector('[data-pagination-next]');
  const allowedSizes = [10, 25, 50, 100];
  let pageSize = 10;
  let page = 1;

  function render(focusArticle = false) {
    const totalPages = Math.max(1, Math.ceil(articles.length / pageSize));
    page = Math.min(Math.max(1, page), totalPages);
    const start = (page - 1) * pageSize;
    const end = Math.min(start + pageSize, articles.length);

    articles.forEach((article, index) => {
      article.hidden = index < start || index >= end;
    });

    pageSizeSelect.value = String(pageSize);
    summary.textContent = articles.length
      ? `Exibindo ${start + 1}–${end} de ${articles.length} artigos · Página ${page} de ${totalPages}`
      : 'Nenhum artigo publicado.';
    pageLabel.textContent = `Página ${page} de ${totalPages}`;
    previous.disabled = page === 1;
    next.disabled = page === totalPages;
    controls.hidden = false;
    navigation.hidden = articles.length === 0;

    if (focusArticle) {
      container.scrollIntoView({ block: 'start' });
      articles[start]?.querySelector('h2 a')?.focus({ preventScroll: true });
    }
  }

  pageSizeSelect.addEventListener('change', () => {
    const selectedSize = Number(pageSizeSelect.value);
    pageSize = allowedSizes.includes(selectedSize) ? selectedSize : 10;
    page = 1;
    render();
  });

  previous.addEventListener('click', () => {
    page -= 1;
    render(true);
  });

  next.addEventListener('click', () => {
    page += 1;
    render(true);
  });

  render();
})();
