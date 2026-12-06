// Case 008 bundle: story, layout, objects, the record shop on a rainy night, Theo (the audio twin, sleeve in hand),
// interactive evidence, the three-relationships reconstruction and the reveal.
import * as THREE from 'three';
import '../case-003/case-003.css';
import '../case-007/case-007.css';
import './case-008.css';
import story from './story.js';
import * as layout from './layout.js';
import {objects} from './objects.js';
import {buildShop as buildEnvironment} from './environment.js';
import {createTownsperson, LOOKS} from '../../characters/townsfolk.js';
import {useNpcModel, turnBone} from '../../characters/npc-models.js';
import {compare, flip, sync, flag, scrub} from './beats.js';
import {reconstruct} from './reconstruct.js';
import {epilogue} from './epilogue.js';

// The handwritten sleeve: a square card sleeve, "AFTER THE RAIN — L.Q." on the front, the test disc peeking out.
function sleeve() {
  const tex = document.createElement('canvas'); tex.width = 128; tex.height = 128;
  const g = tex.getContext('2d'); g.fillStyle = '#efe4cc'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#3a2a22'; g.textAlign = 'center';
  g.font = 'italic bold 17px cursive'; g.fillText('AFTER', 64, 50); g.fillText('THE RAIN', 64, 72); g.font = 'italic 14px cursive'; g.fillText('— L.Q.', 64, 96);
  const map = new THREE.CanvasTexture(tex); map.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Group();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.31, 0.008), [0, 0, 0, 0, 0, 0].map((_, i) => new THREE.MeshStandardMaterial(i === 4 ? {map, roughness: 0.8} : {color: 0xe2d6bc, roughness: 0.8}))));
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.004, 28), new THREE.MeshStandardMaterial({color: 0x151518, roughness: 0.35})); disc.rotation.x = Math.PI / 2; disc.position.set(0.06, 0, 0); s.add(disc);
  return s;
}

// Theo under the awning, the sleeve held low in his right hand, as the café photo caught him.
function createHost() {
  const p = createTownsperson(LOOKS.eliBrandt), r = p.object.userData.rig;
  const held = sleeve(); r.arms.R.hand.add(held); held.position.set(0.05, -0.12, 0.08); 
  const pose = () => { r.arms.R.shoulder.rotation.set(-0.35, 0, -0.1); r.arms.R.elbow.rotation.set(-0.5, 0, 0); };
  const up = p.motion.update; p.motion.update = (...a) => { up(...a); pose(); }; pose();
  return useNpcModel(p, 'audioTwin', {pose: B => {
    const R = B.__root; turnBone(B.RightArm, -0.35, R); turnBone(B.RightForeArm, -0.55, R);
    if (B.__sleeve || !B.RightHand) return;
    B.__sleeve = true;
    // Once the pose is applied, hang the sleeve just below and in front of the hand, then parent it to the hand bone
    // (attach keeps its world size whatever the model's bone scale is).
    queueMicrotask(() => {
      R.updateMatrixWorld(true);
      const h = R.worldToLocal(B.RightHand.getWorldPosition(new THREE.Vector3())), s = sleeve();
      s.position.set(h.x, h.y - 0.12, h.z + 0.1); R.add(s); R.updateMatrixWorld(true); B.RightHand.attach(s);
    });
  }});
}
const onReady = ({world, found}) => world.env?.setFound?.(found);

export default {story, layout, objects, buildEnvironment, createHost, beats: {compare, flip, sync, flag, scrub}, reconstruct, epilogue, onReady};
