import { Dataset, FilterCategory, FacetOption } from '../types';

const generateDatasets = (): Dataset[] => {
  const organisms = ['Homo sapiens', 'Mus musculus', 'Sus scrofa'];
  const tissues = ['Lung', 'Brain', 'Blood', 'Kidney', 'Heart', 'Liver', 'Pancreas', 'Spleen'];
  const diseases = ['Normal', 'COVID-19', 'Lung Adenocarcinoma', 'Alzheimer\'s disease', 'Type 2 Diabetes', 'Influenza'];
  const assays = ['10x 3\' v3', '10x 3\' v2', 'Smart-seq2', 'Sci-RNA-seq', '10x 5\' v1'];
  const sexes = ['Male', 'Female', 'Unknown'];
  const ethnicities = ['European', 'Asian', 'African', 'Hispanic', 'Unknown'];

  const datasets: Dataset[] = [];

  for (let i = 0; i < 60; i++) {
    const org = organisms[Math.floor(Math.random() * organisms.length)];
    const tis = tissues[Math.floor(Math.random() * tissues.length)];
    const dis = diseases[Math.floor(Math.random() * diseases.length)];
    
    datasets.push({
      id: `ds-${i}`,
      title: `${tis} - ${dis} Analysis (${org}) - Study ${i + 1}`,
      collectionName: `Global ${tis} Atlas Project`,
      organism: org,
      tissue: tis,
      disease: dis,
      assay: assays[Math.floor(Math.random() * assays.length)],
      cellCount: Math.floor(Math.random() * 50000) + 500,
      sex: sexes[Math.floor(Math.random() * sexes.length)],
      ethnicity: ethnicities[Math.floor(Math.random() * ethnicities.length)],
      developmentStage: Math.random() > 0.5 ? 'Adult' : 'Fetal',
      publicationDate: `202${Math.floor(Math.random() * 4) + 1}-0${Math.floor(Math.random() * 9) + 1}-15`,
      downloadSize: `${(Math.random() * 5).toFixed(1)} GB`
    });
  }
  return datasets;
};

export const MOCK_DATASETS = generateDatasets();

export const getFacets = (data: Dataset[], category: FilterCategory): FacetOption[] => {
  const counts: Record<string, number> = {};
  
  data.forEach(item => {
    const value = item[category];
    if (value) {
      counts[value] = (counts[value] || 0) + 1;
    }
  });

  return Object.entries(counts)
    .map(([value, count]) => ({ label: value, value, count }))
    .sort((a, b) => b.count - a.count);
};
