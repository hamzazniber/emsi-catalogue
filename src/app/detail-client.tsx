import { router, useLocalSearchParams } from 'expo-router';
import { Button, Text, View } from "react-native";
import { clients as clientsLocaux } from '../data/clients';
import { useListe } from '@/hooks/useListe';
import { getClients } from '@/services/clientsSupabase';


export default function DetailClient() {
const { id } = useLocalSearchParams();
const { liste } = useListe(getClients, clientsLocaux);
const c = liste.find((x: (typeof clientsLocaux)[number]) => String(x.id) === String(id));
return <View style={{ padding:20 }}>
<Text>{c?.nom ?? 'Client introuvable'}</Text>
<Text>Ville : {c?.ville ?? '-'}</Text>
<Text>Tél. : {c?.telephone ?? '-'}</Text>
<Button title="Retour" onPress={() => router.back()} />
</View>;
}