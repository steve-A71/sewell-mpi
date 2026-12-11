// Dealer settings. Each technician picks their store once; the phone remembers it.
// name: shown on the intro and closing card. closing: the store as written in the closing line.
// The voice's pronunciation rules handle Sewell, BMW and GMC.
export const DEALERS = [
 { id: 'ford-lincoln', name: 'Sewell Ford Lincoln', closing: 'Sewell Ford' },
 { id: 'bmw', name: 'Sewell BMW of The Permian Basin', closing: 'Sewell BMW of the Permian Basin' },
 { id: 'cdjr', name: 'Sewell Chrysler Dodge Jeep Ram', closing: 'Sewell Chrysler Dodge Jeep Ram' },
 { id: 'cadillac', name: 'Sewell Cadillac of Midland', closing: 'Sewell Cadillac of Midland' },
 { id: 'buick-gmc', name: 'Sewell Buick GMC of Midland', closing: 'Sewell Buick GMC of Midland' },
 { id: 'chevrolet-gmc', name: 'Sewell Chevrolet GMC', closing: 'Sewell Chevrolet GMC' }
];
export const closingLine = d => `Thank you for choosing ${d.closing} for your vehicle’s needs. This video is a quick look at your completed inspection, and your service advisor can go over the full report with you and answer any questions.`;
