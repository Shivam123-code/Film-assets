// ================================================================ camera (slow, readable; holds on whatever the narration names)
Object.assign(CR, { lw1: V(47.3, 0, 27.75), g1: V(39.4, 0, 28.7), g2: V(50.4, 0, 28.9) });
const SEC = []; const secAt = (a, b) => SEC.push([a, b]);
// ---- courtroom
K(0.0, [42.8, 1.74, 26.25], [42.2, 1.63, 27.7], 30);                       // prof pleading, face to camera
K(2.2, [42.9, 1.76, 26.05], [42.2, 1.62, 27.7], 28);
K(4.2, [43.7, 2.45, 29.7], [44.6, 1.95, 19.5], 32);                          // rise behind him: the judge
K(5.0, [44.4, 2.9, 22.4], [45.0, 1.35, 28.6], 52, { ease: true });           // in front of the bench: everyone laughs
K(6.9, [44.6, 2.75, 22.9], [45.0, 1.3, 28.6], 50);
K(7.6, [44.2, 2.25, 23.9], [44.0, 1.45, 28.0], 54);                          // both lawyers
K(8.4, [46.2, 2.05, 25.0], [49.4, 1.45, 28.7], 44);                          // guard2 + lawyer1
K(9.3, [47.6, 1.9, 24.4], [50.4, 1.3, 23.0], 40);
K(10.4, [48.35, 1.55, 23.15], [50.45, 1.2, 21.5], 32);                       // the court reporter
K(12.3, [48.25, 1.58, 23.05], [50.4, 1.25, 21.5], 29);
K(12.9, [46.6, 2.45, 19.4], [45.0, 2.12, 18.1], 32, { ease: true });         // the judge, bored
K(14.2, [46.75, 2.5, 18.9], [45.0, 2.12, 18.1], 30);
K(15.9, [46.4, 2.6, 17.35], [42.9, 1.55, 26.5], 30);                         // over his shoulder: the plea spot
K(17.0, [44.6, 2.1, 21.9], [42.2, 1.45, 27.75], 30);
K(22.2, [44.1, 2.0, 23.2], [42.2, 1.45, 27.75], 30);
K(23.6, [43.3, 1.85, 25.0], [42.2, 1.55, 27.75], 30);                        // "never this one"
K(24.4, [42.95, 1.76, 26.1], [42.2, 1.63, 27.7], 28);
K(26.25, [42.92, 1.76, 26.18], [42.2, 1.63, 27.7], 27);
K(26.85, [43.3, 1.9, 25.6], [44.9, 2.05, 18.4], 30, { ease: true });         // whip pan (no words) to the judge
K(27.6, [44.6, 2.22, 21.5], [45.0, 2.12, 18.1], 30);
K(31.2, [44.85, 2.22, 20.8], [45.0, 2.12, 18.1], 28);
K(32.9, [44.9, 2.2, 20.9], [44.8, 1.95, 18.3], 30);
K(33.55, [43.3, 1.9, 25.4], [42.3, 1.45, 27.7], 32, { ease: true });         // whip back: the bow
K(35.6, [43.1, 1.85, 25.7], [42.3, 1.55, 27.8], 30);
K(36.5, [43.8, 2.0, 31.4], [42.9, 1.6, 28.8], 36);                           // he turns and walks out, beaming
K(37.5, [44.4, 2.2, 34.6], [43.6, 1.6, 31.6], 38);
K(38.1, [45.0, 9.0, 30.5], [45.2, 2.0, 10.0], 48);                           // up and out ...
K(39.0, [45.4, 19.0, 4.0], [45.7, 2.0, -37.0], 50);                          // ... over Main Street and the bank: "Back in his cell"
K(39.9, [45.9, 9.5, -33.2], [45.4, 0.4, -40.4], 52);
K(40.7, [46.55, 2.55, -42.15], [45.2, 0.7, -39.7], 50, { ease: true });     // the happiest man in the prison
K(42.2, [46.6, 2.45, -42.2], [45.1, 0.75, -39.6], 46);
// ---- morning in the cell
K(43.4, [46.3, 1.85, -41.9], [45.1, 0.9, -39.6], 46);                         // wakes, sits up
K(44.0, [45.95, 1.45, -41.35], [45.2, 0.55, -39.5], 44);                      // the sharp corners
K(45.0, [45.85, 1.4, -41.1], [45.1, 0.6, -39.5], 40);
K(45.6, [45.2, 1.65, -44.6], [45.6, 1.5, -42.6], 48, { ease: true });         // corridor: good morning, guards
K(47.0, [44.4, 1.7, -44.9], [45.7, 1.5, -42.7], 50);
K(48.2, [45.6, 1.75, -45.6], [45.5, 1.45, -42.6], 58);                        // the other prisoners
K(49.6, [43.3, 1.7, -44.6], [42.6, 1.55, -40.9], 46);                         // tough punches his wall
K(51.8, [43.2, 1.65, -44.5], [42.4, 1.5, -40.6], 42);
K(52.4, [45.4, 1.7, -44.2], [45.6, 1.55, -41.6], 40, { ease: true });         // this one hums
K(53.4, [45.4, 1.7, -44.0], [45.6, 1.55, -41.6], 38);
K(54.4, [41.5, 1.6, -43.2], [38.6, 0.8, -44.4], 46);                          // he mops the floors
K(55.4, [33.0, 1.7, -43.3], [30.0, 0.9, -44.5], 46);
K(56.4, [28.6, 1.65, -44.0], [27.2, 1.25, -45.4], 42);                        // fixes the coffee machine
K(57.8, [28.4, 1.6, -44.3], [27.2, 1.25, -45.6], 38);
K(59.6, [27.75, 1.38, -45.0], [27.2, 1.25, -45.85], 30);                      // broken for two years
K(61.8, [27.6, 1.38, -45.15], [27.2, 1.27, -45.85], 26);                      // paper clip + string
K(62.9, [29.6, 1.7, -43.8], [27.4, 1.4, -45.2], 44);                          // the guards loved him
K(64.0, [29.4, 1.7, -43.7], [27.4, 1.4, -45.0], 42);
K(65.5, [45.3, 1.7, -44.6], [45.4, 1.2, -41.6], 48, { ease: true });           // mop in his cell
K(67.3, [45.0, 1.75, -44.9], [45.5, 1.35, -42.2], 46);
K(68.6, [46.2, 1.7, -42.0], [46.6, 1.6, -39.0], 44);                          // called the Professor -> the window
// ---- the view (sunset)
K(69.7, [46.45, 1.7, -40.3], [46.58, 1.68, -38.0], 40);                       // through the bars of the tiny window ...
K(70.6, [46.51, 1.68, -38.5], [46.5, 2.2, -34.2], 52);
K(72.1, [46.4, 1.9, -36.4], [44.0, 2.6, -34.2], 54);                          // ... the back wall of the city bank
K(73.8, [40.0, 1.8, -37.6], [33.4, 1.3, -34.2], 46);                          // red brick, no windows, one iron door
K(74.9, [37.0, 1.8, -37.4], [33.4, 1.3, -34.2], 42);
K(76.6, [26.0, 8.5, -36.2], [46.0, 2.0, -36.3], 50);                          // back to back, the narrow alley
K(78.3, [36.0, 0.5, -37.2], [31.0, 0.1, -37.9], 42);                          // rats and rain
K(79.6, [40.0, 0.6, -37.0], [46.0, 2.2, -38.4], 52);                          // a row of tiny windows
K(81.0, [44.5, 1.2, -36.6], [46.6, 1.9, -38.5], 46);
K(82.4, [46.6, 1.72, -37.35], [46.58, 1.68, -38.6], 36);                      // his face behind the bars
K(84.0, [46.6, 1.72, -37.45], [46.58, 1.68, -38.6], 32);
K(85.6, [46.62, 1.72, -37.8], [46.58, 1.68, -38.6], 30);
// ---- night: scritch
K(86.4, [52.0, 1.75, -44.7], [46.0, 1.4, -43.9], 50, { ease: true });         // the corridor at night, guard stops
K(88.4, [51.0, 1.7, -44.6], [45.5, 1.2, -43.6], 46);
K(89.6, [46.4, 0.6, -43.0], [45.2, 0.35, -39.6], 48);                         // low: under the bed
K(91.2, [46.0, 0.45, -42.65], [45.1, 0.25, -39.4], 44);
K(93.6, [45.8, 0.42, -42.6], [45.0, 0.22, -39.2], 40);
K(94.4, [48.6, 1.6, -44.7], [46.6, 1.5, -43.5], 46, { ease: true });          // the night guard: stop, listen, flashlight
K(97.6, [47.9, 1.65, -44.5], [45.6, 1.2, -42.0], 48);
K(98.4, [46.1, 1.35, -42.75], [45.3, 0.7, -39.5], 46);                        // lying on his back, snoring
K(100.6, [45.9, 1.25, -42.6], [45.2, 0.68, -39.5], 40);
K(102.4, [46.2, 1.4, -43.2], [45.3, 0.8, -39.6], 44);
K(104.6, [47.6, 1.7, -44.6], [46.0, 1.3, -42.8], 50);                         // the guard gives up
// ---- they tore his cell apart
K(106.2, [47.4, 2.2, -45.2], [45.4, 0.9, -41.0], 56, { ease: true });
K(108.4, [48.2, 2.1, -45.4], [45.8, 1.1, -42.4], 58);                         // six guards, a hammer, the captain
K(110.2, [49.4, 1.8, -45.2], [47.6, 1.5, -43.7], 44);
K(111.4, [45.9, 1.9, -42.8], [45.0, 0.8, -40.2], 50);                         // mattress, bricks, toilet
K(113.2, [45.8, 1.75, -42.75], [44.4, 1.0, -41.0], 48);
K(114.8, [45.6, 1.6, -42.7], [44.5, 0.6, -41.8], 46);
K(115.8, [46.4, 1.45, -44.8], [45.0, 0.3, -43.7], 46);                        // knock the floor
K(117.0, [46.0, 1.4, -45.4], [44.2, 0.2, -44.4], 44);                         // the drain
K(118.4, [47.6, 1.6, -42.9], [46.4, 1.35, -41.4], 40);                        // the bed legs
K(120.4, [46.6, 1.9, -45.6], [45.8, 1.25, -42.5], 54);                        // nothing.
K(121.6, [50.8, 1.7, -43.3], [49.2, 1.5, -44.4], 42);                         // prof in the corridor with mop + coffee
K(125.8, [50.6, 1.7, -43.2], [49.2, 1.5, -44.4], 36);
K(126.9, [48.6, 1.0, -45.5], [47.6, 0.6, -44.0], 50);                         // the captain decided it was rats
K(128.3, [48.7, 1.2, -45.5], [47.6, 1.3, -44.0], 46);
// ---- meanwhile, the bank
K(129.2, [47.0, 8.0, -42.0], [45.0, 1.0, -30.0], 52);
K(130.6, [44.0, 2.6, -26.5], [45.0, 1.2, -32.0], 54);                         // in the vault
K(132.4, [43.6, 1.8, -27.6], [44.2, 1.4, -31.0], 46);
K(134.2, [42.2, 1.2, -31.4], [42.2, 0.6, -33.0], 48);                         // a gold bar here
K(135.6, [48.6, 1.9, -31.5], [48.6, 1.8, -33.0], 48);                         // a stack of cash there
K(137.0, [45.6, 1.85, -28.9], [44.0, 1.5, -30.6], 42);                        // the manager, puzzled
K(139.0, [44.25, 1.62, -29.95], [43.95, 1.25, -30.75], 30);                   // the numbers
K(141.4, [44.6, 1.7, -23.2], [43.1, 1.3, -24.4], 42);                         // no broken locks
K(143.6, [44.0, 1.55, -23.4], [43.05, 1.55, -24.4], 34);
K(145.6, [42.5, 1.9, -22.6], [42.8, 1.2, -24.6], 44);                         // a steel door a foot thick
K(147.2, [43.1, 1.62, -23.6], [43.0, 1.6, -24.35], 26);                       // six numbers
K(148.2, [45.6, 1.8, -21.6], [43.6, 1.4, -24.3], 46);                         // checked every hour
K(149.8, [48.0, 2.6, -28.2], [51.3, 3.85, -25.7], 40);                        // the cameras saw nothing
K(151.2, [45.6, 1.9, -21.0], [43.2, 1.2, -24.6], 48);                         // friday: locked
K(153.2, [45.4, 1.9, -21.2], [43.2, 1.2, -24.6], 46);
K(154.4, [43.0, 1.8, -23.0], [43.4, 1.2, -29.0], 50);                         // monday: something gone
K(156.0, [42.6, 1.75, -26.4], [44.0, 1.3, -30.2], 50);                        // police arrest the manager
K(158.2, [43.2, 1.7, -27.0], [44.2, 1.4, -30.0], 44);
K(160.8, [36.6, 1.6, -37.6], [34.6, 1.2, -36.4], 46, { ease: true });          // alley: the police car
K(162.4, [35.1, 1.35, -37.85], [34.4, 1.0, -36.3], 36);                       // crying in the back seat
K(165.6, [35.0, 1.35, -37.9], [34.35, 1.05, -36.3], 32);
K(166.6, [38.6, 1.7, -37.4], [35.8, 1.4, -35.6], 46);                         // nobody believed him
K(167.8, [36.25, 0.95, -33.6], [36.2, 0.7, -34.35], 40, { ease: true });       // the headline
K(170.3, [36.25, 0.95, -33.75], [36.2, 0.7, -34.35], 32);
K(171.2, [41.0, 1.4, -35.0], [46.58, 1.7, -38.5], 46);                        // he watched from his little window
K(173.4, [44.2, 1.55, -35.4], [46.58, 1.68, -38.5], 40);
K(175.0, [46.55, 1.7, -37.4], [46.58, 1.68, -38.6], 32);                      // he stopped humming
K(177.4, [46.55, 1.71, -37.55], [46.58, 1.68, -38.6], 28);
// ---- the reveal: section view along x = 46 (camera east of the cut, looking west)
K(178.6, [52.0, 4.0, -31.0], [46.0, 0.6, -36.0], 52, { ease: true });
K(180.2, [62.0, 2.6, -35.8], [45.6, -0.6, -35.8], 50);                        // cell | alley | vault + the soil below
K(184.0, [62.5, 2.4, -35.8], [45.6, -0.7, -35.8], 48);
K(184.8, [50.6, 0.4, -39.4], [45.4, -0.3, -39.0], 44);                        // the spoon
K(187.2, [50.2, 0.35, -39.3], [45.3, -0.35, -39.0], 40);
K(189.4, [51.0, 1.2, -40.6], [45.5, 0.6, -40.2], 46);                         // pockets of dirt
K(191.4, [51.0, 1.3, -42.6], [45.2, 0.5, -44.0], 50);                         // emptied down the drain
K(193.8, [50.6, 1.4, -43.0], [45.0, 0.6, -44.2], 46);
K(196.0, [51.0, 1.4, -41.6], [45.4, 0.7, -40.2], 50);                         // light on -> in bed
K(198.6, [49.0, 0.55, -40.0], [45.1, 0.2, -38.95], 42);                       // the cut brick under the bed
K(203.2, [48.6, 0.45, -39.6], [45.05, 0.12, -38.85], 34);
K(204.4, [50.0, -0.6, -39.2], [45.3, -1.3, -38.6], 44);                       // under the cell ...
K(205.7, [49.8, -0.9, -36.8], [45.3, -1.6, -36.6], 44);                       // ... under the alley ...
K(206.8, [49.8, -0.9, -34.2], [45.4, -1.6, -34.2], 44);                       // ... under the bank
K(208.2, [50.0, -0.6, -32.6], [45.5, -1.2, -32.4], 44);
K(210.2, [50.2, 1.2, -32.0], [45.6, 0.7, -32.0], 46);                         // up into the darkest corner of the vault
K(212.6, [49.6, 1.45, -31.0], [45.0, 0.8, -32.4], 48);
K(214.2, [52.0, 1.0, -36.0], [45.4, -0.8, -36.4], 50);                        // back through the tunnel ...
K(215.6, [51.0, 1.4, -40.2], [45.2, 0.6, -39.6], 46);                         // ... in bed before the count
K(216.4, [50.4, -0.8, -36.2], [45.4, -1.55, -36.1], 42);                      // the stash grows
K(221.6, [50.2, -0.7, -36.1], [45.4, -1.55, -36.0], 38);
K(222.6, [51.0, 1.2, -40.0], [45.3, 0.6, -39.5], 44);                         // he didn't want to get out
K(224.0, [56.0, 2.0, -33.0], [45.6, 0.3, -31.0], 46);                         // empty the vault
K(225.7, [128.0, 9.0, -12.0], [45.0, 0.2, -12.0], 40);                        // the whole block in section
K(227.4, [70.0, 3.2, 13.0], [45.6, 0.9, 13.0], 34);                           // an innocent man in a cell
K(228.9, [66.0, 3.0, 13.0], [45.6, 0.9, 13.2], 32);
K(230.2, [128.0, 9.0, -12.0], [45.0, 0.2, -12.0], 40);                        // a month of nights
K(236.8, [124.0, 8.6, -12.0], [45.0, 0.2, -12.0], 40);
K(238.0, [72.0, 3.2, 10.0], [45.6, 0.9, 12.6], 36);                           // locked up
K(238.9, [74.0, 3.0, -28.0], [45.6, 0.9, -29.0], 40);                         // police stuck at the vault
K(240.2, [70.0, 3.0, 12.0], [45.6, 0.9, 13.0], 34);                           // can't rob a bank from a cell
K(241.8, [66.0, 3.2, 15.4], [45.4, 1.2, 15.8], 38);
K(242.6, [58.0, 3.0, 19.2], [45.0, 1.9, 18.1], 36);                           // the judge threw the case out
K(243.6, [56.0, 3.0, 19.6], [45.0, 1.9, 18.1], 32);
K(244.2, [53.0, 2.4, 3.6], [50.5, 1.2, 7.4], 46, { ease: true });             // the manager goes home to his family
K(245.8, [52.4, 2.0, 4.0], [50.4, 1.1, 7.6], 44);
K(246.6, [50.0, 1.55, 6.9], [49.6, 0.95, 7.6], 38);                           // page nine
K(247.6, [49.75, 1.25, 7.25], [49.82, 0.88, 7.62], 28);
K(248.5, [49.75, 1.22, 7.28], [49.82, 0.86, 7.62], 24);
K(249.4, [48.0, 4.5, -4.0], [42.0, 1.5, -12.0], 46);                          // the bank ...
K(250.8, [44.0, 20.0, -18.0], [41.0, 0.0, -26.0], 52);                        // ... moved the vault to the other side
K(252.6, [42.0, 22.0, -16.0], [40.0, 0.0, -27.0], 50);
K(253.4, [46.6, 3.0, -35.2], [46.6, 1.7, -38.6], 46);                         // he heard the trucks
K(254.8, [46.6, 1.72, -37.4], [46.58, 1.68, -38.6], 34);
K(257.0, [46.62, 1.72, -37.6], [46.58, 1.68, -38.6], 30);
K(257.8, [46.6, 2.4, -42.0], [45.2, 0.65, -39.5], 48, { ease: true });         // back to bed, no scraping
K(259.8, [46.4, 2.3, -42.1], [45.2, 0.6, -39.5], 44);
K(260.8, [48.0, 12.0, -44.0], [56.0, 1.0, -56.0], 50);                        // five years later ...
K(262.0, [76.0, 3.0, -56.0], [66.5, 2.0, -60.0], 48);                          // ... the gate swings open
K(263.4, [74.0, 1.9, -58.2], [68.5, 1.4, -60.0], 44);                         // he walks out
K(265.6, [74.6, 1.85, -59.0], [70.6, 1.4, -60.0], 40);
K(267.4, [74.8, 1.85, -59.2], [71.0, 1.4, -60.2], 38);
K(267.9, [73.6, 1.9, -57.3], [69.4, 1.3, -61.6], 48);                         // the guards line up
K(269.4, [72.6, 1.8, -58.4], [70.2, 1.4, -61.4], 40);
K(271.0, [73.0, 1.75, -59.4], [71.3, 1.6, -60.5], 32);                        // the professor smiles
K(272.4, [72.8, 1.72, -59.65], [71.4, 1.62, -60.4], 28);
K(274.8, [72.7, 1.72, -59.75], [71.4, 1.62, -60.4], 26);
K(275.6, [71.85, 1.55, -59.9], [71.55, 1.25, -60.35], 28);                    // the ad in the paper
K(277.3, [71.8, 1.5, -59.95], [71.55, 1.22, -60.38], 24);
K(278.4, [62.0, 14.0, -30.0], [54.0, 1.0, -16.0], 50);                        // he applied
K(279.6, [54.6, 2.0, -11.6], [52.6, 1.1, -14.0], 46);                         // they looked at his references
K(281.0, [53.9, 1.35, -13.4], [53.5, 0.95, -14.0], 34);                       // the captain's letter
K(284.0, [53.85, 1.33, -13.45], [53.5, 0.95, -14.0], 30);
K(285.0, [54.8, 1.9, -11.8], [52.5, 1.3, -14.0], 44);                         // hired on the spot
K(286.2, [54.6, 1.85, -11.9], [52.5, 1.3, -14.0], 40);
K(287.2, [47.6, 2.6, -27.6], [45.4, 0.6, -31.4], 48, { ease: true });          // night: he mops the bank floor
K(290.6, [46.8, 2.0, -29.0], [45.5, 0.4, -31.8], 42);
K(291.6, [46.3, 0.8, -31.1], [45.6, 0.05, -32.0], 40);                        // under one loose tile ...
K(293.0, [49.6, -0.6, -34.8], [45.4, -1.6, -36.0], 44);                       // ... a tunnel full of gold
K(295.2, [50.2, -0.4, -35.6], [45.4, -1.6, -36.0], 40);
K(296.8, [70.0, 18.0, -12.0], [45.0, 1.0, -36.0], 46);                        // nobody checks the prison next door
K(299.4, [76.0, 26.0, -4.0], [44.0, 2.0, -40.0], 44);
K(301.8, [78.0, 28.0, -2.0], [44.0, 2.5, -41.0], 44);
secAt(tYouSee + 0.75, tHome + 0.45); secAt(tSpot + 1.0, tBecause + 1.1);
const secOn = (t) => SEC.some(([a, b]) => t >= a && t < b);

// ================================================================ staging (who is where, when)
const SCH = new Map(); const placeAt = (a, fn) => SCH.set(a, fn);
const stand = (p, yaw, extra = {}) => ({ x: p.x, y: p.y || 0, z: p.z, yaw, ...extra });
const within = (t, a, b) => t >= a && t < b;
function path(pts, t0, t1) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const tot = L[L.length - 1];
  return (t) => { const u = cl((t - t0) / (t1 - t0)), e = u < 0.12 ? u * u / 0.24 : u > 0.88 ? 1 - (1 - u) * (1 - u) / 0.24 : (u - 0.06) / 0.88; const d = cl(e) * tot; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
    const x = lerp(pts[i - 1][0], pts[i][0], k), z = lerp(pts[i - 1][1], pts[i][1], k); const yaw = Math.atan2(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const moving = t > t0 && t < t1; const sp = moving ? tot / (t1 - t0) * (u < 0.12 ? u / 0.12 : u > 0.88 ? (1 - u) / 0.12 : 1) : 0;
    return { x, y: 0, z, yaw, walk: d, speed: sp }; }; }
const flashT = [T('Let me out.') - 0.45, T('Let me see my kids.') - 0.3, T('Let me go home.') - 0.3, tNever - 0.25];
const courtOn = (t) => t < tBack - 0.2;
const BEDLIE = (t, extra = {}) => ({ x: 46.12, y: 0.63, z: -39.47, yaw: Math.PI / 2, pitch: -Math.PI / 2, ...extra });
const profWalkOut = path([[42.2, 27.75], [42.6, 29.2], [43.6, 31.6], [44.6, 34.6]], tWalks - 0.2, tWalks + 2.6);
const profMop = path([[44.0, -44.3], [38.0, -44.4], [31.5, -44.4], [28.3, -44.9], [27.25, -45.15]], tMopped - 0.6, tFixed + 0.2);
const guardsMorning = path([[56.0, -44.6], [34.0, -44.6]], tMorning - 0.6, tMorning + 6.5), guardsMorning2 = path([[58.5, -43.9], [36.0, -43.9]], tMorning - 0.3, tMorning + 6.8);
const nightGuard = path([[58.0, -44.4], [46.0, -44.2]], tNight - 0.4, tGuardStop + 0.4), nightGuard2 = path([[46.0, -44.2], [36.0, -44.4]], tStopped + 1.6, tStopped + 7.0);
const ratRun = path([[24.0, -37.95], [44.0, -37.95]], tRats - 1.6, tRats + 1.4), ratRun2 = path([[52.0, -42.7], [44.5, -44.9]], tRatsC + 0.2, tRatsC + 1.6);
const copLead = path([[43.6, -27.0], [43.0, -24.0], [36.0, -24.5], [33.4, -33.2], [33.6, -35.6], [34.4, -35.4]], tCode - 0.2, tCried - 0.3);
const mgrLead = path([[44.2, -28.0], [43.3, -24.3], [36.6, -25.0], [33.9, -33.6], [34.0, -35.8], [34.5, -36.0]], tCode - 0.1, tCried - 0.3);
const profCrawl = path([[45.2, -38.4], [45.3, -36.6], [45.45, -34.4], [45.55, -33.0]], tUCell - 0.4, tUp + 0.2);
const profGateWalk = path([[64.2, -60.0], [68.4, -60.1], [71.4, -60.4]], tWalksOut - 0.9, tLetterW + 1.4);
const familyWalk = path([[51.0, 9.6], [51.0, 8.4], [50.6, 7.7]], tHome - 0.5, tHome + 1.2);
const kidsRun = path([[53.6, 5.6], [51.4, 7.0]], tHome + 0.1, tHome + 1.0), kidsRun2 = path([[54.2, 6.2], [51.6, 7.5]], tHome + 0.2, tHome + 1.1);
const moverPath = path([[44.0, -27.0], [43.0, -23.5], [33.0, -23.0], [32.3, -26.0]], tOnly - 0.6, tMoved + 2.4), moverPath2 = path([[45.0, -28.0], [43.5, -23.0], [34.0, -22.6], [33.0, -25.4]], tOnly + 0.2, tMoved + 3.0);
const nightMop = path([[46.6, -30.4], [44.6, -31.2], [46.4, -31.9], [44.8, -32.4]], tEveryN - 0.6, tSpot + 0.6);

// helpers to read cell vs lie state for prof
function profCell(t) {
  if (t < tWakes - 0.2) return BEDLIE(t);                                                // back from court: lying, beaming
  if (t < tMakes - 0.1) return { x: 45.2, y: 0, z: -39.78, yaw: Math.PI };              // sat up on the bed edge
  if (t < tMorning - 0.3) return { x: 45.25, y: 0, z: -40.55, yaw: 0 };                  // making the bed
  if (t < tMopped - 0.6) return { x: 45.55, y: 0, z: -42.15, yaw: Math.PI };            // at the bars
  return null;
}
placeAt(prof, (t) => {
  if (t < flashT[0] || within(t, flashT[3], tWalks - 0.2)) return stand(CR.spot, Math.PI + 0.33);
  if (within(t, tWalks - 0.2, tBack - 0.8)) return profWalkOut(t);
  if (within(t, tBack - 0.8, tMopped - 0.6)) return profCell(t);
  if (within(t, tMopped - 0.6, tFixed + 0.2)) return profMop(t);
  if (within(t, tFixed + 0.2, tKeepMop - 0.3)) return { x: 27.25, y: 0, z: -45.15, yaw: Math.PI };
  if (within(t, tKeepMop - 0.3, tView - 0.4)) return { x: 45.6, y: 0, z: -41.6, yaw: Math.PI };
  if (within(t, tView - 0.4, tView + 0.5)) return { x: 45.1, y: 0, z: -40.9, yaw: 0.6 };
  if (within(t, tStand - 0.5, tNight - 0.3)) return { x: 46.55, y: 0, z: -39.25, yaw: 0 };
  if (within(t, tNight - 0.3, tTore + 0.1)) return BEDLIE(t);
  if (within(t, tTore + 0.1, tMeanwhile - 0.2)) return { x: 49.3, y: 0, z: -44.35, yaw: -Math.PI / 2 - 0.25 };
  if (within(t, tWatched - 0.3, tYouSee + 0.75)) return { x: 46.55, y: 0, z: -39.25, yaw: 0 };
  if (within(t, tSpoon - 0.6, tPockets - 0.3)) return { x: 45.25, y: -0.95, z: -39.6, yaw: 0.0 };          // in the hole under the bed (section)
  if (within(t, tPockets - 0.3, tPockets + 1.8)) return { x: 45.3, y: 0, z: -40.7, yaw: Math.PI };
  if (within(t, tPockets + 1.8, tLightOn - 0.1)) return { x: 45.0, y: 0, z: -43.7, yaw: Math.PI / 2 };       // at the drain, mopping
  if (within(t, tLightOn - 0.1, tEntrance + 0.2)) return BEDLIE(t);
  if (within(t, tUCell - 0.6, tUp + 0.2)) { const p = profCrawl(t); return { ...p, y: -2.24, yaw: Math.PI * 0.99 + 0 }; }
  if (within(t, tUp + 0.2, tCrawled + 1.6)) { const u = cl((t - tUp - 0.2) / 2.2); return { x: 45.6, y: lerp(-1.9, 0.04, sm(u)), z: -31.85, yaw: Math.PI }; }
  if (within(t, tCrawled + 1.6, tBackBed - 0.2)) { const p = profCrawl(tUp - (t - tCrawled - 1.6) * 3.0); return { ...p, y: -2.24, yaw: 0.02 }; }
  if (within(t, tBackBed - 0.2, tGold2 - 0.4)) return BEDLIE(t);
  if (within(t, tGold2 - 0.4, tDidnt - 0.3)) return { x: 45.35, y: -2.24, z: -35.2, yaw: 0.0 };
  if (within(t, tDidnt - 0.3, tInnocent - 0.6) || within(t, tCant - 0.4, tThrew)) return BEDLIE(t);
  if (within(t, tTrucks - 0.4, tBed2 + 0.4)) return { x: 46.55, y: 0, z: -39.25, yaw: 0 };
  if (within(t, tBed2 + 0.4, tFive)) return BEDLIE(t);
  return null; });
placeAt(prof2, (t) => {
  if (within(t, tFive + 0.4, tLineUp + 0.2)) return profGateWalk(t);
  if (within(t, tLineUp + 0.2, tApplied + 0.6)) return { x: 71.4, y: 0, z: -60.4, yaw: Math.PI / 2 + 0.25 };
  if (within(t, tRefs - 0.8, tHired - 0.3)) return { x: 51.25, y: 0, z: -14.0, yaw: Math.PI / 2 };
  if (within(t, tHired - 0.3, tEveryN - 0.6)) return { x: 52.0, y: 0, z: -12.9, yaw: Math.PI / 2 + 0.5 };
  if (within(t, tEveryN - 0.6, tSpot + 2.0)) { const p = nightMop(t); return { ...p, yaw: p.yaw + Math.PI * 0.5 }; }
  return null; });
placeAt(tough, (t) => within(t, flashT[0], flashT[1]) ? stand(CR.spot, Math.PI + 0.33) : within(t, tMorning, tHums) ? { x: 42.6, y: 0, z: within(t, tMen - 0.3, tHums) ? -40.0 : -42.0, yaw: within(t, tMen - 0.3, tHums) ? 0 : Math.PI + 0.4 } : null);
placeAt(mom, (t) => within(t, flashT[1], flashT[2]) ? stand(CR.spot, Math.PI + 0.33) : null);
placeAt(oldcon, (t) => within(t, flashT[2], flashT[3]) ? stand(CR.spot, Math.PI + 0.33) : within(t, tMorning, tHums) ? { x: 48.5, y: 0, z: -42.05, yaw: Math.PI - 0.5 } : null);
placeAt(judge, (t) => courtOn(t) || within(t, tLocked, tHome) ? { x: CR.judge.x, y: 0.9, z: CR.judge.z, yaw: 0 } : null);
placeAt(lawyer1, (t) => courtOn(t) ? stand(CR.lw1, Math.PI - 0.32) : null);
placeAt(lawyer2, (t) => courtOn(t) ? stand(CR.lw2, Math.PI + 0.42) : null);
placeAt(guard1, (t) => courtOn(t) ? stand(CR.g1, Math.PI * 0.62) : within(t, tMorning - 0.6, tMorning + 6.5) ? guardsMorning(t) : within(t, tLoved - 0.4, tKeepMop) ? { x: 29.0, y: 0, z: -44.6, yaw: -Math.PI / 2 - 0.3 } :
  within(t, tKeepMop, tView - 0.5) ? { x: 44.4, y: 0, z: -43.4, yaw: 0.4 } : within(t, tTore, tMeanwhile) ? { x: 45.2, y: 0, z: -40.55, yaw: 0 } : within(t, tVolunteer - 0.4, tLightOn) ? { x: 42.6, y: 0, z: -44.4, yaw: Math.PI / 2 } :
  within(t, tLineUp - 1.4, tApplied) ? { x: 70.2, y: 0, z: -62.2, yaw: 0.2 } : null);
placeAt(guard2, (t) => courtOn(t) ? stand(CR.g2, -Math.PI * 0.7) : within(t, tMorning - 0.3, tMorning + 6.8) ? guardsMorning2(t) : within(t, tBread - 0.5, tKeepMop) ? { x: 28.4, y: 0, z: -44.3, yaw: -Math.PI * 0.75 } :
  within(t, tTore, tMeanwhile) ? { x: 44.65, y: 0, z: -41.2, yaw: -Math.PI / 2 } : within(t, tLineUp - 1.4, tApplied) ? { x: 69.2, y: 0, z: -62.4, yaw: 0.15 } : null);
placeAt(guard3, (t) => within(t, tBroken - 0.5, tLoved + 4) ? { x: 28.9, y: 0, z: -45.0, yaw: -Math.PI / 2 - 0.6 } : within(t, tNight - 0.4, tGuardStop + 0.4) ? nightGuard(t) : within(t, tGuardStop + 0.4, tStopped + 1.6) ? { x: 46.0, y: 0, z: -44.2, yaw: Math.PI } :
  within(t, tStopped + 1.6, tStopped + 7.0) ? nightGuard2(t) : within(t, tTore, tMeanwhile) ? { x: 44.75, y: 0, z: -41.62, yaw: -Math.PI / 2 } : within(t, tLightOn - 0.4, tEntrance + 4) ? { x: 45.8, y: 0, z: -43.4, yaw: Math.PI } :
  within(t, tLineUp - 1.4, tApplied) ? { x: 68.2, y: 0, z: -62.6, yaw: 0.1 } : null);
placeAt(guard1b, (t) => within(t, tTore, tMeanwhile) ? { x: 45.6, y: 0, z: -43.55, yaw: Math.PI / 2 } : within(t, tHourly - 1.2, tCameras) ? { x: 44.2, y: 0, z: -22.6, yaw: Math.PI + 0.3 } : null);
placeAt(guard2b, (t) => within(t, tTore, tMeanwhile) ? { x: 43.6, y: 0, z: -44.35, yaw: Math.PI / 2 } : null);
placeAt(guard3b, (t) => within(t, tTore, tMeanwhile) ? { x: 46.5, y: 0, z: -41.3, yaw: -Math.PI / 2 } : null);
placeAt(captain, (t) => within(t, tTore, tMeanwhile) ? { x: 47.6, y: 0, z: -44.0, yaw: -Math.PI / 2 + 0.6 } : within(t, tLineUp - 1.4, tApplied) ? { x: 66.4, y: 0, z: -57.6, yaw: Math.PI / 2 + 0.3 } : null);
placeAt(reporter, (t) => courtOn(t) ? { x: CR.rep.x, y: 0, z: CR.rep.z, yaw: -Math.PI / 2 } : null);
placeAt(teller, (t) => courtOn(t) ? { x: SEAT.gal1.x, y: 0, z: SEAT.gal1.z, yaw: Math.PI } : within(t, tRefs - 0.8, tEveryN - 0.6) ? (t < tHired - 0.3 ? { x: 53.75, y: 0, z: -14.0, yaw: -Math.PI / 2 } : { x: 53.0, y: 0, z: -13.1, yaw: -Math.PI / 2 - 0.5 }) : null);
placeAt(cop2, (t) => courtOn(t) ? { x: SEAT.gal2.x, y: 0, z: SEAT.gal2.z, yaw: Math.PI } : within(t, tArrest - 0.6, tCode - 0.2) ? { x: 43.0, y: 0, z: -27.6, yaw: Math.PI - 0.3 } : within(t, tCode - 0.2, tCried - 0.3) ? copLead(t + 0.4) :
  within(t, tCried - 0.3, tWatched + 0.6) ? { x: 36.4, y: 0, z: -35.2, yaw: -Math.PI / 2 - 0.4 } : within(t, tStuck - 0.6, tCant) ? { x: 42.6, y: 0, z: -29.5, yaw: Math.PI - 0.5 } : null);
placeAt(cop1, (t) => within(t, tArrest - 0.6, tCode - 0.2) ? { x: 44.8, y: 0, z: -29.2, yaw: Math.PI + 0.4 } : within(t, tCode - 0.2, tCried - 0.3) ? copLead(t - 0.4) : within(t, tCried - 0.3, tWatched + 0.6) ? { x: 35.2, y: 0, z: -35.0, yaw: Math.PI + 0.2 } :
  within(t, tStuck - 0.6, tCant) ? { x: 44.4, y: 0, z: -29.2, yaw: Math.PI + 0.4 } : null);
placeAt(manager, (t) => within(t, tMonday - 0.5, tArrest + 1.6) ? { x: 44.0, y: 0, z: -30.55, yaw: Math.PI - 0.15 } : within(t, tArrest + 1.6, tCode - 0.1) ? { x: 44.2, y: 0, z: -28.4, yaw: 0.2 } : within(t, tCode - 0.1, tCried - 0.3) ? mgrLead(t) :
  within(t, tCried - 0.3, tWatched + 3.2) ? (t < tWatched ? { x: 34.0, y: 0.05, z: -36.0, yaw: Math.PI / 2 } : { x: 34.0 + (t - tWatched) * 2.2, y: 0.05, z: -36.0, yaw: Math.PI / 2 }) :
  within(t, tInnocent - 0.8, tHome - 0.5) ? { x: 43.0, y: 0, z: 14.6, yaw: Math.PI / 2 } : within(t, tHome - 0.5, tOnly - 0.5) ? familyWalk(t) : null);
placeAt(wife, (t) => within(t, tHome - 0.6, tOnly - 0.5) ? { x: 49.6, y: 0.14, z: 6.6, yaw: 0.6 } : null);
placeAt(kid1, (t) => within(t, tHome - 0.6, tOnly - 0.5) ? { ...kidsRun(t), y: 0.14 } : null);
placeAt(kid2, (t) => within(t, tHome - 0.6, tOnly - 0.5) ? { ...kidsRun2(t), y: 0.14 } : null);
placeAt(guard2b, (t) => within(t, tTore, tMeanwhile) ? { x: 43.6, y: 0, z: -44.35, yaw: Math.PI / 2 } : within(t, tOnly - 0.6, tMoved + 3) ? moverPath(t) : null);
placeAt(guard3b, (t) => within(t, tTore, tMeanwhile) ? { x: 46.5, y: 0, z: -41.3, yaw: -Math.PI / 2 } : within(t, tOnly, tMoved + 3) ? moverPath2(t) : null);

// ================================================================ acting beyond the courtroom
const nod = (a, t) => a.act([{ t, pose: 'idle', face: 'happy', dur: 0.3 }]);
prof.act([{ t: tBack - 0.8, pose: 'lie', face: 'joy', look: V(45.2, 3.0, -39.4), dur: 0.01, fdur: 0.01 }, { t: tWakes - 0.25, pose: { ...POSES.sit, seatH: 0.5 }, face: 'content', look: V(46, 1.6, -44), dur: 0.35 },
  { t: tMakes - 0.1, pose: 'makeBed', face: 'content', look: V(45.2, 0.5, -39.5), dur: 0.4 }, { t: tMorning - 0.3, pose: 'greet', face: 'happy', look: guard1, dur: 0.4 }, { t: tMorning + 2.0, look: guard2 },
  { t: tHums - 0.4, pose: 'behind', face: 'hum', look: V(45.5, 1.7, -46), dur: 0.5 }, { t: tMopped - 0.6, pose: 'mop', face: 'hum', look: V(30, 0.2, -44.5), dur: 0.4 }, { t: tFixed + 0.2, pose: 'fix', face: 'determined', look: V(27.2, 1.25, -45.85), dur: 0.4 },
  { t: tNeverC, face: 'content' }, { t: tLoved - 0.2, pose: 'idle', face: 'happy', look: guard3, dur: 0.4 }, { t: tBread, pose: { ...POSES.coffee }, look: guard2 }, { t: tKeepMop - 0.3, pose: 'holdMop', face: 'proud', look: guard1, dur: 0.4 },
  { t: tCalled - 0.1, pose: 'bow', face: 'happy', dur: 0.35 }, { t: tCalled + 0.8, pose: 'idle', dur: 0.4 }, { t: tView - 0.4, pose: 'idle', face: 'content', look: V(46.6, 1.7, -38.0) },
  { t: tStand - 0.5, pose: 'behind', face: 'serene', look: V(46.58, 1.9, -34.0), dur: 0.01 }, { t: tNight - 0.3, pose: 'lie', face: 'sleep', look: null, dur: 0.01 }, { t: tLying - 0.2, face: 'snore' },
  { t: tTore + 0.1, pose: 'holdMop', face: 'polite', look: captain, dur: 0.01 }, { t: tCorr, look: guard1b }, { t: tCorr + 2.0, pose: { ...POSES.holdMop, L: [-0.25, -0.42, 0.5], hL: 'grip', twL: 50 }, look: V(46, 1.5, -42), face: 'polite' },
  { t: tWatched - 0.3, pose: 'window', face: 'worried', look: V(36, 1.0, -36.2), dur: 0.01 }, { t: tStopHum, face: 'sad' },
  { t: tSpoon - 0.6, pose: 'kneelDig', face: 'determined', look: V(45.2, -0.3, -38.6), dur: 0.01 }, { t: tPockets - 0.3, pose: 'pockets', face: 'sly', look: V(46, 1.2, -44), dur: 0.01 },
  { t: tPockets + 1.8, pose: 'mop', face: 'hum', look: V(45.0, 0, -44.3), dur: 0.01 }, { t: tLightOn - 0.1, pose: 'lie', face: 'sleep', look: null, dur: 0.01 }, { t: tUCell - 0.6, pose: 'crawl', face: 'determined', look: V(45.5, -1.8, -30), dur: 0.01 },
  { t: tUp + 0.2, pose: { ...POSES.handsUp, L: [0.2, 0.7, 0.2], R: [0.2, 0.7, 0.2] }, face: 'determined', look: V(45.6, 1.6, -31.0), dur: 0.01 }, { t: tCrawled + 0.4, pose: 'carry', face: 'sly', look: V(46, 1.0, -30), dur: 0.4 },
  { t: tCrawled + 1.6, pose: 'crawl', face: 'determined', look: V(45.4, -1.8, -42), dur: 0.01 }, { t: tBackBed - 0.2, pose: 'lie', face: 'serene', look: null, dur: 0.01 }, { t: tGold2 - 0.4, pose: { ...POSES.kneelDig, R: [-0.06, -0.8, 0.6], hR: 'flat' }, face: 'content', look: V(45.4, -1.8, -36.0), dur: 0.01 },
  { t: tDidnt - 0.3, pose: 'lie', face: 'content', look: null, dur: 0.01 }, { t: tEmpty, face: 'sly' }, { t: tTrucks - 0.4, pose: 'window', face: 'listen', look: V(40, 2.0, -36), dur: 0.01 }, { t: tListened, face: 'worried' },
  { t: tBed2 + 0.4, pose: 'lie', face: 'serene', look: null, dur: 0.01 }]);
prof.lip({ ...LIPS.d04 }); const profLips = [LIPS.d04];
// "thank you" mouthed with the narrator, "coffee, anyone?" in the corridor
function fakeLip(t0, text, dur) { const n = Math.round(dur * 30), v = [], o = [], e = []; const map = { a: 'A', e: 'E', i: 'E', o: 'O', u: 'U', y: 'E', m: 'M', b: 'M', p: 'M', f: 'F', v: 'F', l: 'L', r: 'R' };
  const letters = text.toLowerCase().replace(/[^a-z]/g, ''); for (let i = 0; i < n; i++) { const ch = letters[Math.floor(i / n * letters.length)] || 'm'; v.push(map[ch] || 'C'); o.push('aeiouy'.includes(ch) ? 0.75 : 0.25); e.push(i < 4 ? 0.6 : 0); } v.push('M'); o.push(0); e.push(0); return { t0, fps: 30, v: v.join(''), o, e }; }
const LIPSET = new Map([[prof, [LIPS.d04, fakeLip(tThank + 0.05, 'thank you', 0.55), fakeLip(tCoffeeQ - 1.4, 'coffee anyone', 1.0)]], [prof2, [LIPS.d06]], [manager, [fakeLip(tSwore, 'I swear on my mother', 1.1), fakeLip(tSwore2, 'on my children', 0.9)]], [guard1, [fakeLip(tAsks + 0.1, 'so what now professor', 1.2)]]]);
judge.act([{ t: tLocked, pose: { ...POSES.sitDesk, seatH: 0.48 }, face: 'bored', look: V(45, 1.4, 25), dur: 0.01 }, { t: tThrew - 0.4, pose: { ...POSES.gavelUp, sit: 1, seatH: 0.48 }, face: 'deadpan', dur: 0.3 }, { t: tThrew + 0.35, pose: { ...POSES.gavelDn, sit: 1, seatH: 0.48 }, dur: 0.1 }]);
tough.act([{ t: tMorning, pose: 'window', face: 'confused', look: prof, dur: 0.01 }, { t: tMen - 0.3, pose: 'idle', face: 'angry', look: V(42.6, 1.6, -38.0), dur: 0.2 }, { t: tPunch - 0.25, pose: 'punch', face: 'furious', dur: 0.12 }, { t: tPunch + 0.15, pose: 'idle', face: 'wince', dur: 0.25 },
  { t: tPunch + 0.7, pose: 'punch', face: 'furious', dur: 0.12 }, { t: tPunch + 1.1, pose: 'handsHips', face: 'angry', dur: 0.3 }]);
oldcon.act([{ t: tMorning, pose: 'window', face: 'confused', look: prof, dur: 0.01 }, { t: tOther + 0.3, face: 'worried' }]);
guard1.act([{ t: tMorning - 0.6, pose: 'idle', face: 'happy', look: prof, dur: 0.01 }, { t: tLoved - 0.4, pose: 'coffee', face: 'joy', look: prof, dur: 0.01 }, { t: tKeepMop, pose: 'thumbsUp', face: 'happy', look: prof, dur: 0.3 }, { t: tCalled, pose: 'wave', face: 'joy' },
  { t: tTore, pose: 'carry', face: 'determined', look: V(45, 0.4, -39.5), dur: 0.01 }, { t: tVolunteer - 0.4, pose: 'idle', face: 'happy', look: prof, dur: 0.01 }, { t: tLineUp - 1.4, pose: 'attention', face: 'proud', look: prof2, dur: 0.01 }, { t: tLineUp + 0.3, pose: 'shake', face: 'happy', dur: 0.3 }, { t: tAsks - 0.2, pose: 'idle', face: 'listen' }]);
guard2.act([{ t: tMorning - 0.3, pose: 'idle', face: 'polite', look: prof, dur: 0.01 }, { t: tBread - 0.5, pose: { ...POSES.coffee, R: [-0.15, -0.4, 0.7] }, face: 'happy', look: prof, dur: 0.01 },
  { t: tTore, pose: 'hammer', face: 'determined', look: V(44.1, 0.6, -41.2), dur: 0.01 }, { t: tTapped, pose: 'hammerDn', dur: 0.12 }, { t: tTapped + 0.35, pose: 'hammer', dur: 0.15 }, { t: tTapped + 0.7, pose: 'hammerDn', dur: 0.12 }, { t: tTapped + 1.05, pose: 'hammer', dur: 0.15 },
  { t: tNothing - 0.2, pose: 'idle', face: 'confused', look: captain }, { t: tLineUp - 1.4, pose: 'attention', face: 'happy', look: prof2, dur: 0.01 }]);
guard3.act([{ t: tBroken - 0.5, pose: 'coffee', face: 'sad', look: P.coffee.position.clone().add(V(0, 0.2, 0)), dur: 0.01 }, { t: tString + 0.2, face: 'surprised' }, { t: tLoved - 0.2, face: 'joy', look: prof },
  { t: tNight - 0.4, pose: 'flashlight', face: 'neutral', look: V(40, 1.6, -44), dur: 0.01 }, { t: tGuardStop + 0.4, pose: 'flashlight', face: 'listen', look: V(45.4, 0.4, -40.0), dur: 0.4 }, { t: tGuardStop + 1.2, pose: { ...POSES.flashlight, L: [-0.25, 0.3, 0.3], hL: 'cup' }, head: [0, 0, 14] },
  { t: tShine - 0.1, pose: { ...POSES.flashlight, R: [-0.06, -0.12, 0.8] }, face: 'stern', look: V(45.2, 0.7, -39.5), dur: 0.3 }, { t: tStopped + 0.8, pose: 'idle', face: 'confused', dur: 0.4 },
  { t: tTore, pose: 'makeBed', face: 'stern', look: V(44.4, 0.4, -42.0), dur: 0.01 }, { t: tNothing - 0.2, pose: 'idle', face: 'confused', look: captain }, { t: tLightOn - 0.4, pose: 'flashlight', face: 'stern', look: V(45.2, 0.5, -39.5), dur: 0.01 }, { t: tTapped2 - 0.8, pose: 'tapWall', face: 'stern', look: V(45.05, 0.1, -38.8) },
  { t: tLineUp - 1.4, pose: 'attention', face: 'happy', look: prof2, dur: 0.01 }]);
guard1b.act([{ t: tTore, pose: { ...POSES.kneelDig, R: [0.0, -0.95, 0.5], hR: 'fist' }, face: 'stern', look: V(45.0, 0, -43.7), dur: 0.01 }, { t: tKnocked, pose: { ...POSES.kneelDig, R: [0.0, -1.0, 0.45], hR: 'fist' }, dur: 0.1 },
  { t: tKnocked + 0.25, pose: { ...POSES.kneelDig, R: [0.0, -0.85, 0.5], hR: 'fist' }, dur: 0.1 }, { t: tNothing - 0.2, pose: 'idle', face: 'confused', look: captain }, { t: tHourly - 1.2, pose: 'idle', face: 'stern', look: V(43, 1.6, -24.3), dur: 0.01 }, { t: tHourly + 0.4, pose: 'point', look: V(40, 3.2, -24.6) }]);
guard2b.act([{ t: tTore, pose: 'flashlight', face: 'stern', look: V(44.9, 0, -44.3), dur: 0.01 }, { t: tDrain - 0.2, pose: { ...POSES.flashlight, R: [-0.1, -0.7, 0.5] }, dur: 0.3 }, { t: tNothing - 0.2, pose: 'idle', face: 'confused', look: captain },
  { t: tOnly - 0.6, pose: 'carry', face: 'determined', look: null, dur: 0.01 }]);
guard3b.act([{ t: tTore, pose: 'idle', face: 'stern', look: V(46.4, 0.5, -40), dur: 0.01 }, { t: tLegs - 0.2, pose: { ...POSES.newspaper, R: [-0.05, -0.1, 0.55], L: [-0.05, -0.15, 0.6] }, face: 'confused', look: V(46.2, 1.55, -41.0), dur: 0.3 },
  { t: tNothing - 0.2, pose: 'idle', face: 'confused', look: captain }, { t: tOnly, pose: 'carry', face: 'determined', look: null, dur: 0.01 }]);
captain.act([{ t: tTore, pose: 'angryPoint', face: 'furious', look: V(45, 1.0, -40.5), dur: 0.01 }, { t: tAngryCap, pose: 'angryPoint', face: 'shout', look: 'cam' }, { t: tFlipped, look: V(45, 1.0, -40.5), face: 'angry' },
  { t: tNothing, pose: 'handsHips', face: 'furious' }, { t: tCorr + 1.5, look: prof, face: 'angry' }, { t: tRatsC, pose: 'shrug', face: 'bored', look: V(46.5, 0, -44.4), dur: 0.35 },
  { t: tLineUp - 1.4, pose: 'folded', face: 'proud', look: prof2, dur: 0.01 }]);
manager.act([{ t: tMonday - 0.5, pose: 'newspaper', face: 'worried', look: V(43, 1.0, -33), dur: 0.01 }, { t: tNeverLot, pose: 'listenChin', face: 'confused' }, { t: tNumbers - 0.2, pose: 'newspaper', face: 'confused', look: V(43.95, 1.2, -30.7) },
  { t: tNoLocks, pose: 'idle', face: 'worried', look: V(43, 1.4, -24.4) }, { t: tFriday, pose: 'idle', face: 'neutral', look: V(43, 1.4, -24.4) }, { t: tMonMorn + 0.4, pose: 'handsUp', face: 'shocked', look: V(42, 0.6, -33) },
  { t: tArrest + 0.2, pose: 'idle', face: 'shocked', look: cop1, dur: 0.3 }, { t: tArrest + 1.6, pose: 'cuffed', face: 'scared', look: V(43, 1.4, -24.2), dur: 0.4 }, { t: tCode - 0.1, pose: 'cuffed', face: 'crying', look: V(33, 1.4, -34), dur: 0.3 },
  { t: tCried - 0.3, pose: 'sitCuffed', face: 'crying', look: V(36, 1.4, -36), dur: 0.01 }, { t: tSwore, pose: { ...POSES.sitCuffed, head: [-4, -20, 0] }, face: 'pleading', look: cop2 }, { t: tNobody, face: 'crying', look: V(40, 1, -36) },
  { t: tInnocent - 0.8, pose: { ...POSES.sit, seatH: 0.46 }, face: 'sad', look: V(46, 0.4, 14), dur: 0.01 }, { t: tCant, face: 'worried' }, { t: tThrew + 0.5, face: 'surprised' },
  { t: tHome - 0.5, pose: 'idle', face: 'joy', look: kid1, dur: 0.01 }, { t: tHome + 1.2, pose: { ...POSES.kneelDig, hinge: 5, spine: [8, 0, 0], L: [-0.1, -0.55, 0.62], R: [-0.1, -0.55, 0.62], hL: 'cup', hR: 'cup' }, face: 'crying', look: kid1, dur: 0.5 }]);
cop1.act([{ t: tArrest - 0.6, pose: 'handsHips', face: 'stern', look: manager, dur: 0.01 }, { t: tArrest + 1.2, pose: { ...POSES.cuffed, L: [-0.2, -0.55, 0.65], R: [-0.2, -0.55, 0.65] }, face: 'stern' }, { t: tCode - 0.2, pose: 'idle', look: null },
  { t: tCried - 0.3, pose: 'folded', face: 'stern', look: manager }, { t: tNobody, pose: 'shrug', face: 'bored', look: cop2 }, { t: tStuck - 0.6, pose: 'listenChin', face: 'confused', look: V(45, 1.6, -33), dur: 0.01 }]);
cop2.act([{ t: tArrest - 0.6, pose: 'idle', face: 'stern', look: manager, dur: 0.01 }, { t: tCried - 0.3, pose: 'handsHips', face: 'stern', look: manager }, { t: tNobody, pose: 'idle', face: 'deadpan', look: cop1 }, { t: tStuck - 0.6, pose: 'shrug', face: 'confused', look: cop1, dur: 0.01 }]);
teller.act([{ t: tRefs - 0.8, pose: { ...POSES.newspaper, sit: 1, seatH: 0.46 }, face: 'listen', look: V(53.4, 0.9, -14.0), dur: 0.01 }, { t: tFiveYrs + 2.5, face: 'surprised' }, { t: tHired - 0.3, pose: 'shake', face: 'happy', look: prof2, dur: 0.3 }]);
prof2.act([{ t: tFive + 0.4, pose: 'idle', face: 'proud', look: V(76, 1.6, -58), dur: 0.01 }, { t: tLineUp + 0.2, pose: 'shake', face: 'happy', look: guard1, dur: 0.4 }, { t: tAsks, pose: 'idle', face: 'listen', look: guard1 }, { t: tSmiles - 0.1, face: 'sly', look: 'cam' },
  { t: tAd - 0.2, pose: 'newspaper', face: 'sly', look: V(71.55, 1.2, -60.4), dur: 0.4 }, { t: tRefs - 0.8, pose: { ...POSES.sit, seatH: 0.46 }, face: 'polite', look: teller, dur: 0.01 }, { t: tHired - 0.3, pose: 'shake', face: 'joy', look: teller, dur: 0.3 },
  { t: tEveryN - 0.6, pose: 'mop', face: 'hum', look: V(45.6, 0, -32.0), dur: 0.01 }, { t: tSpot, face: 'sly' }]);
wife.act([{ t: tHome - 0.6, pose: 'idle', face: 'joy', look: manager, dur: 0.01 }, { t: tHome + 1.0, pose: 'cryFace', face: 'crying', dur: 0.4 }]);
for (const k of [kid1, kid2]) k.act([{ t: tHome - 0.6, pose: 'idle', face: 'joy', look: manager, dur: 0.01 }, { t: tHome + 1.0, pose: 'handsUp', face: 'joy', dur: 0.4 }]);
// props in hands
prof.hold(PR.mop, 'R'); prof.hold(PR.spoon, 'R'); prof.hold(PR.goldBar, 'R'); guard3.hold(PR.flash, 'R'); guard2.hold(PR.hammer, 'R'); guard2b.hold(PR.flash2, 'R'); guard3b.hold(PR.legPipe, 'R'); guard1.hold(PR.cup2, 'R'); guard3.hold(PR.cup3, 'L');
guard2.hold(PR.bread, 'R'); prof.hold(PR.pot, 'L'); manager.hold(PR.clip, 'R', { rot: [0, Math.PI / 2, 0] }); prof2.hold(PR.bag, 'L'); prof2.hold(PR.letter, 'R'); prof2.hold(PR.paper, 'R', { rot: [0, 0, 0] }); teller.hold(PR.letter.clone(), 'R');
prof2.hold(PR.mop2, 'R'); guard2b.hold(PR.goldBar.clone(), 'L'); guard3b.hold(PR.goldBar.clone(), 'L');
const vis = (o, on) => { if (o) o.visible = !!on; };
function propState(t) {
  vis(PR.gavel, courtOn(t) || within(t, tLocked, tHome)); vis(PR.mop, within(t, tMopped - 0.6, tFixed + 0.2) || within(t, tKeepMop - 0.3, tView - 0.4) || within(t, tTore, tMeanwhile) || within(t, tMopHandle, tPockets - 0.3) || within(t, tPockets + 1.8, tLightOn - 0.1));
  vis(PR.spoon, within(t, tSpoon - 0.6, tMopHandle)); vis(PR.goldBar, within(t, tCrawled + 0.4, tBackBed - 0.2) || within(t, tGold2 - 0.4, tDidnt - 0.3));
  vis(PR.flash, within(t, tNight - 0.4, tStopped + 7) || within(t, tLightOn - 0.4, tEntrance + 4)); vis(PR.hammer, within(t, tTore, tMeanwhile)); vis(PR.flash2, within(t, tTore, tMeanwhile)); vis(PR.legPipe, within(t, tTore, tMeanwhile));
  vis(PR.cup2, within(t, tLoved - 0.4, tKeepMop)); vis(PR.cup3, within(t, tBroken - 0.5, tLoved + 4)); vis(PR.bread, within(t, tBread - 0.5, tBread + 0.9)); vis(PR.pot, within(t, tCorr + 2.0, tMeanwhile)); vis(PR.clip, within(t, tMonday - 0.5, tArrest + 1.6));
  vis(PR.bag, within(t, tFive + 0.4, tApplied + 0.6)); vis(PR.letter, within(t, tFive + 0.4, tAd - 0.2)); vis(PR.paper, within(t, tAd - 0.2, tApplied + 0.6)); vis(PR.mop2, within(t, tEveryN - 0.6, tSpot + 2.0));
  teller.held.forEach(h => vis(h.obj, within(t, tRefs - 0.8, tHired - 0.3))); guard2b.held.slice(1).forEach(h => vis(h.obj, within(t, tOnly - 0.6, tMoved + 3))); guard3b.held.slice(1).forEach(h => vis(h.obj, within(t, tOnly, tMoved + 3)));
  // the mop leaning in his cell corner (after they let him keep it)
  PR.mopCell.visible = within(t, tCalled, tSpot); if (!PR.mopCell.parent) { scene.add(PR.mopCell); PR.mopCell.position.set(46.8, 0.88, -42.25); PR.mopCell.rotation.z = 0.12; }
  if (within(t, tSpoon - 0.6, tPockets) || within(t, tUCell - 1, tBackBed)) PR.mopCell.visible = false;
  // coffee machine: broken (red) -> fixed (green) -> pours
  const fixedT = tString + 0.15; P.coffeeLed.material.emissive.set(t < fixedT ? '#ff2a1a' : '#30ff60'); P.coffeeFill.visible = t > fixedT + 0.3;
  // vault: door + wheel, gold/cash slots, the hole and the tile
  const closeF = within(t, tFriday + 0.6, tMonMorn + 0.2), openA = closeF ? (1 - sm(ramp(t, tFriday + 0.6, tFriday + 1.6))) : sm(ramp(t, tMonMorn + 0.1, tMonMorn + 1.0));
  const doorA = t < tFriday + 0.6 ? 1 : (t < tMonMorn + 0.1 ? openA : openA); P.vaultDoor.rotation.y = -1.45 * (t < tSteel ? 1 : t < tSteel + 1.2 ? 1 - 0.5 * sm(ramp(t, tSteel, tSteel + 1.2)) : t < tSixNum ? 0.5 : doorA);
  P.vaultWheel.rotation.z = (within(t, tFriday + 1.2, tFriday + 2.2) ? (t - tFriday - 1.2) * 6 : 0) + (within(t, tMonMorn - 0.4, tMonMorn + 0.4) ? (t - tMonMorn) * -6 : 0);
  const taken = t < tMonday ? 0 : t < tGoldHere ? 1 : t < tInnocent ? 2 + Math.floor(cl((t - tGoldHere) / 40) * 6) : t < tMoved ? 8 + Math.floor(cl((t - tInnocent) / 11) * 120) : 999;
  const m4 = new THREE.Matrix4(); P.goldSlots.forEach((s, i) => { const gone = (i % 37 === 5 && taken >= 1) || (i % 37 === 11 && taken >= 2) || (taken > 2 && (i * 7919) % 260 < taken - 2) || taken >= 999; m4.makeTranslation(s.p.x, gone ? -50 : s.p.y, s.p.z); P.goldI.setMatrixAt(s.i, m4); }); P.goldI.instanceMatrix.needsUpdate = true;
  P.cashSlots.forEach((s, i) => { const gone = (i === 40 && t > tCashThere) || (taken > 8 && (i * 104729) % 300 < (taken - 8) * 0.8) || taken >= 999; m4.makeTranslation(s.p.x, gone ? -50 : s.p.y, s.p.z); P.cashI.setMatrixAt(s.i, m4); }); P.cashI.instanceMatrix.needsUpdate = true;
  P.vaultTile.position.y = within(t, tUp + 0.2, tCrawled + 1.6) ? 0.05 + 0.1 * sm(ramp(t, tUp + 0.3, tUp + 1.0)) : within(t, tSpot + 0.5, tBecause) ? 0.05 + 0.012 : 0.05;
  P.vaultTile.position.x = within(t, tUp + 0.2, tCrawled + 1.6) ? 45.6 + 0.6 * sm(ramp(t, tUp + 0.6, tUp + 1.4)) : 45.6;
  G.vault.visible = t < tMoved + 1.5 || within(t, tEveryN - 1, 400); G.newVault.visible = t > tMoved + 0.5; P.vaultDoor.visible = t < tMoved + 1.0;
  // the cell: mattress flipped, toilet seat, brick
  P.mattress.rotation.x = within(t, tFlipped - 0.1, tMeanwhile) ? -1.25 * sm(ramp(t, tFlipped - 0.1, tFlipped + 0.5)) : 0; P.mattress.position.z = -39.47 + (within(t, tFlipped - 0.1, tMeanwhile) ? 0.25 * sm(ramp(t, tFlipped - 0.1, tFlipped + 0.5)) : 0);
  P.blanket.visible = !within(t, tFlipped, tMeanwhile) && !(within(t, tMakes - 0.1, tMakes + 0.5)); P.toiletSeat.rotation.x = within(t, tToilet - 0.2, tMeanwhile) ? -1.2 : 0;
  const brickOut = within(t, tSpoon - 0.8, tPockets - 0.3) || within(t, tEntrance + 0.4, tEntrance + 2.4) || within(t, tUCell - 1, tBackBed); P.brick.position.z = -38.765 + (brickOut ? 0.35 : 0); P.brickHole.visible = brickOut;
  // stash under the alley, the glowing path, newspaper box
  const nGold = t < tGold2 ? 0 : t < tDidnt ? Math.floor(4 + cl((t - tGold2) / 5.5) * 30) : t < tMonth ? 34 : Math.min(200, 34 + Math.floor(cl((t - tMonth) / 8) * 160));
  if (P.stashI.count !== nGold) { for (let i = 0; i < nGold; i++) { const lay = Math.floor(i / 24), k = i % 24; m4.makeRotationY((k % 3) * 0.2).setPosition(-0.32 + (k % 6) * 0.13 + (lay % 2) * 0.05, lay * 0.075 - 0.05, -0.35 + Math.floor(k / 6) * 0.2); P.stashI.setMatrixAt(i, m4); } P.stashI.count = nGold; P.stashI.instanceMatrix.needsUpdate = true; }
  const gl = within(t, tUnder - 0.2, tSpoon) ? sm(ramp(t, tUnder, tUnder + 2.4)) : 0; P.glow.visible = gl > 0; P.glow.geometry.setDrawRange(0, Math.floor(P.glowCount * gl / 3) * 3);
  // gate swings open
  if (P.gate) P.gate.rotation.y = -Math.PI / 2 + (t > tFive ? 1.5 * sm(ramp(t, tFive + 0.3, tFive + 1.6)) : 0);
  // vehicles: police car in the alley (drives away while he watches), movers' truck, prison van at the gate (5 years later)
  police.grp.visible = within(t, tCode, tStopHum + 1); if (police.grp.visible) { const s = t < tWatched + 0.4 ? 35.6 : 35.6 + 0.5 * 2.2 * (t - tWatched - 0.4) ** 2 * 0.9; police.place(alleyRoute, alleyRoute.len - s, {}); lbR.material.emissiveIntensity = 0.4 + 2.2 * (Math.sin(t * 9) > 0); lbB.material.emissiveIntensity = 0.4 + 2.2 * (Math.sin(t * 9) < 0); }
  truck.grp.visible = within(t, tOnly - 1, tBed2 + 0.5); if (truck.grp.visible) truck.place(alleyRoute, alleyRoute.len - 30.0, {}); truck2.grp.visible = within(t, tOnly - 1, tMoved + 4); if (truck2.grp.visible) truck2.place(mainRouteW, 38, {});
  // rats in the alley and the corridor
  const r0 = ratRun(t), r1 = ratRun2(t); if (P.rats[0]) { P.rats[0].visible = within(t, tRats - 1.6, tRats + 1.4); P.rats[0].position.set(r0.x, 0.02, r0.z); P.rats[0].rotation.y = r0.yaw - Math.PI / 2; }
  if (P.rats[1]) { P.rats[1].visible = within(t, tRatsC + 0.2, tRatsC + 1.6); P.rats[1].position.set(r1.x, 0.02, r1.z); P.rats[1].rotation.y = r1.yaw - Math.PI / 2; } if (P.rats[2]) P.rats[2].visible = within(t, tBackToBack, tHate);
  P.adPoster.visible = t > tAd - 2; apology.visible = within(t, tHome, tOnly + 1); bench2 && (bench2.visible = true);
}

// ================================================================ lights per scene
function lightsAt(t, night) {
  const court = t < tBack - 0.3, cellDay = within(t, tBack - 0.6, tView + 2) && !within(t, tMopped - 0.6, tKeepMop - 0.3), station = within(t, tMopped - 0.6, tKeepMop - 0.3);
  const corridorN = (x) => [[x, 3.2, -44.25, night ? 3.2 : 7, night ? '#ffd8a0' : '#ffe8d0']];
  if (court) return rig([[38, 6, 24, 30], [52, 6, 24, 30], [45, 5.5, 21, 24], [45, 5.5, 31, 18]]);
  if (station) return rig([[27, 2.8, -45, 10], [33, 2.8, -44.3, 8], [40, 2.8, -44.3, 8], [45.5, 2.7, -40.8, 4]]);
  if (cellDay || within(t, tTore, tMeanwhile) || within(t, tVolunteer - 1, tLightOn)) return rig([[45.5, 2.7, -40.8, night ? 0.8 : 4.5], ...corridorN(40), ...corridorN(46), ...corridorN(52)]);
  if (within(t, tView + 2, tNight - 0.5) || within(t, tWatched - 1, tYouSee + 0.6) || within(t, tTrucks - 1, tBed2)) return rig([[38.3, 3.3, -34.9, night ? 9 : 3, '#ffc070'], [52, 3.3, -37.8, night ? 9 : 3, '#ffc070'], [46.6, 2.2, -40.0, 1.5, '#ffb070']]);
  if (within(t, tNight - 0.5, tTore) || within(t, tBed2, tFive)) return rig([[45.5, 2.7, -40.8, 0.25, '#90a8ff'], [40, 3.1, -44.25, 2.2, '#ffd0a0'], [52, 3.1, -44.25, 2.2, '#ffd0a0']]);
  if (within(t, tMeanwhile, tCried - 0.5)) return rig([[45, 3.6, -29.2, within(t, tFriday + 1.6, tMonMorn) ? 1 : 9, '#fff0dc'], [40, 3.6, -29.2, 6], [43.2, 3.0, -21.5, 10], [50, 3.6, -29.2, 6]]);
  if (within(t, tCried - 0.5, tWatched)) return rig([[38.3, 3.3, -34.9, 4, '#ffc070'], [36, 2.6, -36.3, 2]]);
  if (within(t, tYouSee + 0.6, tHome)) return rig([[45.2, -1.0, -39.6, 3.5, '#ffb060', 6], [45.4, -1.2, -36.0, 4, '#ffb060', 6], [45.6, -1.1, -33.0, 3, '#ffb060', 6], [45.5, 2.6, -40.8, night ? 0.8 : 3.0], [44.6, 2.8, -29, 5]]);
  if (within(t, tFive, tApplied)) return rig([]);
  if (within(t, tApplied, tEveryN - 0.6)) return rig([[52.5, 3.5, -14, 12], [42, 3.5, -16, 10]]);
  if (within(t, tEveryN - 0.6, 400)) return rig([[45.2, 3.6, -30.0, 7, '#ffe6c8'], [45.4, -1.2, -36.0, 6, '#ffb040', 7], [41, 3.6, -29, 3]]);
  return rig([]);
}
function spotAt(t) {   // the night guard's flashlight
  const on = within(t, tShine + 0.35, tStopped + 0.9) || within(t, tLightOn + 0.2, tEntrance) || within(t, tDrain - 0.1, tLegs - 0.2);
  spot.intensity = on ? 40 : 0; if (!on) return;
  const who = within(t, tDrain - 0.1, tLegs - 0.2) ? guard2b : guard3; const p = V(); (who.held.find(h => h.obj === (who === guard3 ? PR.flash : PR.flash2)) || who.held[0]).obj.getWorldPosition(p); spot.position.copy(p).add(V(0, 0.12, 0));
  spot.target.position.copy(who === guard3 ? V(45.2, 0.6, -39.6) : V(44.95, 0.0, -44.35)); spot.target.updateMatrixWorld();
}

// ================================================================ per-frame
const ACTOR_MATS = ACTMATS;
function setState(t) {
  const night = within(t, tNight - 0.4, tTore + 0.2) || within(t, tSpoon - 0.3, tInnocent - 0.6) || within(t, tTrucks - 0.4, tFive + 0.3) || t > tEveryN - 0.4 || within(t, tFriday + 0.6, tMonMorn + 0.1);
  const sk = skyState(SKYK, t); applySky(sk, t);
  const c = applyCam(camera, t, shakeAt(t));
  const sec = secOn(t); setSection(sec, 46, ACTOR_MATS); updateRoofs(camera.position, sec ? false : null);
  sun.target.position.copy(c.g); sun.position.copy(c.g).add(sk.sun.clone().multiplyScalar(150)); sun.target.updateMatrixWorld(); const fd = camera.position.distanceTo(c.g);
  const hs = Math.max(16, Math.min(110, fd * 1.25)); Object.assign(sun.shadow.camera, { left: -hs, right: hs, top: hs, bottom: -hs }); sun.shadow.camera.updateProjectionMatrix();
  dof.uniforms.focus.value = fd; dof.uniforms.aper.value = fd < 25 ? 12 / Math.max(1.5, fd) : 0;
  grade.uniforms.boil.value.set(Math.floor(t * 8) * 0.137 % 1, Math.floor(t * 8) * 0.291 % 1);
  const fb = within(t, flashT[0] - 0.2, flashT[3]) ? 0.75 : 0; grade.uniforms.sepia.value = fb; grade.uniforms.vig.value = fb * 0.9 + (sec ? 0.25 : 0);
  grade.uniforms.flash.value = flashAt(t); grade.uniforms.cool.value = night ? 0.35 : 0; grade.uniforms.warm.value = within(t, tStand - 1, tNight - 1) ? 0.18 : 0.05;
  M.winGlow.emissiveIntensity = night ? 1.6 : 0.0;
  lightsAt(t, night); spotAt(t); propState(t); updRain(t, within(t, tView + 2, tNight + 0.5) ? 1 : 0);
  for (const [a, set] of LIPSET) { let cur = set[0]; for (const L of set) if (t >= L.t0 - 0.2) cur = L; a.lipT = cur; }
  for (const [a, fn] of SCH) { const p = fn(t); if (!p) { a.root.visible = false; continue; } a.root.visible = true; a.place(p.x, p.y, p.z, t, { yaw: p.yaw, camera, lookAt: p.lookAt || undefined, walk: p.walk, speed: p.speed, pitch: p.pitch }); }
  for (const a of Object.values(A)) if (!SCH.has(a)) a.root.visible = false;
}
function shakeAt(t) { for (const b0 of [tBangs + 0.42, tThrew + 0.42]) { const b = t - b0; if (b > 0 && b < 0.35) return 0.022 * (1 - b / 0.35); } const p = t - (tPunch + 0.05); return p > 0 && p < 0.25 ? 0.01 : 0; }
function flashAt(t) { let f = 0; for (const x of [...flashT, tYouSee + 0.75, tHome + 0.45, tSpot + 1.0, tBecause + 1.1]) { const d = t - x; if (d > -0.08 && d < 0.32) f = Math.max(f, 0.24 * (1 - Math.abs(d) / 0.32)); } return f; }

// ================================================================ sound events
ev(tCourt, 'laugh', 1); ev(tLawyers - 0.1, 'laugh', 0.6); ev(tGuardsL - 0.1, 'laugh', 0.6); ev(tReporter + 0.8, 'typestop', 0.6); flashT.forEach((x, i) => ev(x, 'flash', i < 3 ? 0.8 : 0.5));
ev(tBangs + 0.42, 'gavel', 1); ev(tBangs + 0.72, 'gavel', 0.45); ev(26.45, 'whoosh', 0.6); ev(33.2, 'whoosh', 0.6); ev(37.9, 'whoosh', 1); ev(38.9, 'whoosh', 0.8); ev(tBack + 0.2, 'cellclank', 0.6);
ev(tWakes + 0.8, 'bell', 1); ev(tMakes + 0.4, 'sheet', 0.6); ev(tPunch + 0.05, 'punch', 1); ev(tPunch + 0.75, 'punch', 0.8); ev(tHums - 0.2, 'hum', 1); ev(tMopped - 0.4, 'mop', 0.7); ev(tFixed + 0.5, 'tink', 0.6);
ev(tString + 0.15, 'ding', 0.7); ev(tString + 0.45, 'pour', 0.8); ev(tLoved + 0.2, 'laugh', 0.4); ev(tKeepMop + 0.4, 'cellclank', 0.5); ev(tView + 1.2, 'whoosh', 0.5); ev(tRats - 0.8, 'rats', 0.8); ev(tStand - 0.2, 'hum', 0.6);
[tScritch, T('Scritch.', tScritch + 0.3), T('Scritch.', tScritch + 0.9)].forEach(x => ev(x - 0.05, 'scritch', 1)); ev(tSoft + 0.3, 'scritch', 0.4); ev(tSoft + 1.3, 'scritch', 0.35); ev(tShine + 0.35, 'click', 0.8); ev(tLying + 0.6, 'snore', 0.9); ev(tLying + 2.6, 'snore', 0.9);
ev(tTore, 'crash', 0.6); ev(tFlipped + 0.1, 'flip', 0.9); [0, 0.35, 0.7, 1.05].forEach(d => ev(tTapped + 0.1 + d, 'tap', 0.8)); ev(tToilet + 0.3, 'clank', 0.5); [0, 0.25].forEach(d => ev(tKnocked + 0.1 + d, 'knock', 0.9)); ev(tLegs + 0.4, 'clank', 0.5); ev(tNothing, 'silence', 1);
ev(tRatsC + 0.3, 'rats', 0.9); ev(tMeanwhile - 0.5, 'whoosh', 0.8); ev(tGoldHere + 0.2, 'gold', 0.6); ev(tSixNum, 'tick', 0.7); ev(tFriday + 0.8, 'vault', 1); ev(tMonMorn + 0.1, 'vault', 0.9); ev(tArrest + 1.2, 'cuffs', 1); ev(tCried - 0.6, 'cardoor', 0.9);
ev(tHeadline + 0.2, 'paper', 0.6); ev(tWatched + 0.4, 'carstart', 0.8); ev(tStopHum, 'humstop', 0.8); ev(tYouSee + 0.75, 'magic', 1); ev(tUnder + 0.1, 'sparkle', 0.8); ev(tSpoon + 0.3, 'dig', 0.9); ev(tMopHandle + 0.2, 'dig', 0.9); ev(tDrainE, 'pour', 0.5);
ev(tLightOn + 0.2, 'click', 0.8); ev(tTapped2 - 0.4, 'tap', 0.8); ev(tTapped2 + 0.0, 'tap', 0.8); ev(tUCell - 0.3, 'crawl', 0.8); ev(tUp + 0.6, 'scrape', 0.7); ev(tCrawled + 0.8, 'gold', 0.7); ev(tCrawled + 1.6, 'timelapse', 0.7); ev(tGold2, 'gold', 0.6); ev(tCashThere, 'gold', 0.4);
ev(tInnocent - 0.6, 'whoosh', 0.6); ev(tMonth + 0.2, 'timelapse', 0.8); ev(tThrew + 0.42, 'gavel', 1); ev(tHome + 0.45, 'magic', 0.6); ev(tHome + 0.9, 'cheer', 0.6); ev(tApology + 0.5, 'paper', 0.5); ev(tMoved - 0.4, 'truck', 0.8); ev(tTrucks, 'truck', 0.6);
ev(tFive + 0.4, 'gate', 1); ev(tFive - 0.2, 'whoosh', 0.7); ev(tLineUp + 0.4, 'clap', 0.6); ev(tAd + 0.2, 'paper', 0.5); ev(tApplied - 0.1, 'whoosh', 0.8); ev(tHired + 0.2, 'ding', 0.6); ev(tEveryN, 'mop', 0.6); ev(tSpot + 1.0, 'magic', 0.9); ev(tSpot + 2.2, 'gold', 0.6); ev(tBecause + 1.1, 'whoosh', 0.7); ev(DUR - 2.2, 'title', 0.8);
window.EVSPEC = { tBack, tView, tNight, tTore, tMeanwhile, tCried, tWatched, tYouSee, tInnocent, tHome, tOnly, tTrucks, tFive, tApplied, tEveryN, tBecause, DUR };
