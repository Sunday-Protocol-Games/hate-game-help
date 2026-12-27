// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

import again from './again.js';
import archives from './archives.js';
import armory from './armory.js';
import feast from './feast.js';
import lobby from './lobby.js';
import mail from './mail.js';
import mars from './mars.js';
import step from './step.js';
import sublet from './sublet.js';
import waiting from './waiting.js';

/** Every floor, in the order of the story. Each says which is `next`, and a way out may say otherwise. */
export default [lobby, waiting, feast, mail, mars, sublet, armory, archives, again, step];
