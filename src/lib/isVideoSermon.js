export function isVideoSermon(sermon) {
  return (sermon.platform || '').toLowerCase() === 'youtube';
}
