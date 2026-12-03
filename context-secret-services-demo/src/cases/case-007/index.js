// Case 007 bundle: story, layout, objects, the water annex at night, Jason (the one who came home, torch in hand),
// interactive evidence, the two-timeline reconstruction and the reveal.
import * as THREE from 'three';
import '../case-003/case-003.css';
import './case-007.css';
import story from './story.js';
import * as layout from './layout.js';
import {objects} from './objects.js';
import {buildAnnex as buildEnvironment} from './environment.js';
import {createTownsperson, LOOKS} from '../../characters/townsfolk.js';
import {useNpcModel, turnBone} from '../../characters/npc-models.js';
import {slide, sync, tape, pair, scrub} from './beats.js';
import {reconstruct} from './reconstruct.js';
import {epilogue} from './epilogue.js';

// Jason holds a torch pointed at the floor; the pose is re-applied after his idle motion each frame.
function createHost() {
  const p = createTownsperson(LOOKS.jason), r = p.object.userData.rig;
  const torch = new THREE.Group(); r.arms.R.hand.add(torch); torch.position.set(0, -0.06, 0.06);
  torch.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.26, 12), new THREE.MeshStandardMaterial({color: 0x2a2d3c, metalness: 0.5, roughness: 0.4})));
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.034, 12), new THREE.MeshStandardMaterial({color: 0xfff6c8, emissive: 0xfff2b0, emissiveIntensity: 2})); lens.position.y = -0.131; lens.rotation.x = Math.PI / 2; torch.add(lens);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.3, 20, 1, true), new THREE.MeshBasicMaterial({color: 0xfff2c0, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide})); beam.position.y = -0.78; torch.add(beam);
  const pose = () => { r.arms.R.shoulder.rotation.set(-0.75, 0, -0.12); r.arms.R.elbow.rotation.set(-0.35, 0, 0); torch.rotation.set(0.9, 0, 0); };
  const up = p.motion.update; p.motion.update = (...a) => { up(...a); pose(); }; pose();
  // The owner's sculpted Jason replaces the built-in figure: right arm angled down, torch in hand, beam on the floor.
  return useNpcModel(p, 'floralMan', {pose: B => {
    const R = B.__root; turnBone(B.RightArm, -0.75, R); turnBone(B.RightForeArm, -0.35, R);
    if (!B.__torch && B.RightHand) {
      R.updateMatrixWorld(true);
      const t = new THREE.Group(); t.position.copy(R.worldToLocal(B.RightHand.getWorldPosition(new THREE.Vector3())));
      t.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, -0.7, 0.72).normalize());
      t.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.26, 12), new THREE.MeshStandardMaterial({color: 0x2a2d3c, metalness: 0.5, roughness: 0.4})));
      const lens2 = new THREE.Mesh(new THREE.CircleGeometry(0.034, 12), new THREE.MeshStandardMaterial({color: 0xfff6c8, emissive: 0xfff2b0, emissiveIntensity: 2})); lens2.position.y = -0.131; lens2.rotation.x = Math.PI / 2; t.add(lens2);
      const beam2 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.3, 20, 1, true), new THREE.MeshBasicMaterial({color: 0xfff2c0, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide})); beam2.position.y = -0.78; t.add(beam2);
      R.add(t); B.__torch = t;
    }
  }});
}
const onReady = ({world, found}) => world.env?.setFound?.(found);

export default {story, layout, objects, buildEnvironment, createHost, beats: {slide, sync, tape, pair, scrub}, reconstruct, epilogue, onReady};
