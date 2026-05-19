async function savePostClickHandler(event) {
  const button = event.currentTarget;
  const postId = button.dataset.postId;
  const isSaved = button.dataset.saved === 'true';
  const scope = button.closest('[data-status-scope]');

  window.setStatus(scope, '');
  window.setLoading(button, true);

  try {
    await window.apiRequest(isSaved ? `/api/saved-posts/${postId}` : '/api/saved-posts', {
      method: isSaved ? 'DELETE' : 'POST',
      body: isSaved ? undefined : JSON.stringify({ post_id: postId }),
      headers: isSaved
        ? undefined
        : {
            'Content-Type': 'application/json'
          }
    });

    if (isSaved && new window.URLSearchParams(window.location.search).get('tab') === 'saved') {
      window.location.reload();
      return;
    }

    window.setLoading(button, false);
    button.dataset.saved = isSaved ? 'false' : 'true';
    button.dataset.loadingText = isSaved ? 'Saving...' : 'Removing...';
    button.textContent = isSaved ? 'Save' : 'Saved';
    window.setStatus(scope, isSaved ? 'Removed from saved.' : 'Saved to your list.', 'info');
  } catch (error) {
    window.setStatus(scope, error.message, 'error');
    window.setLoading(button, false);
  }
}

document.querySelectorAll('.save-post-btn').forEach(button => {
  button.addEventListener('click', savePostClickHandler);
});
