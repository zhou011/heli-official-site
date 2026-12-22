import './styles.css';
import './guide.css';
import './videos.css';
import './main.js';
import { initVideoList } from './video-list.js';

initVideoList(document.querySelector('[data-video-grid]'));
