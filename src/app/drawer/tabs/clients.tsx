import { router } from 'expo-router';
import { Pressable, ScrollView, Text } from 'react-native';
import { clients as clientsLocaux } from '../../../data/clients';
import { useListe } from '@/hooks/useListe';
import { getClients } from '@/services/clientsSupabase';


export default function Clients() {
  const { liste, source } = useListe(getClients, clientsLocaux);
  return (
<ScrollView>

      <Text >
       Client
      </Text>
      <Text>{source}</Text>

    {liste.map((a: (typeof clientsLocaux)[number]) => (
<Pressable key={a.id}
onPress={() => router.push({
pathname: "/detail-client", params: { id : a.id }
})}
>
<Text style={{ fontWeight: "bold" }}>{a.nom}</Text>
<Text>{a.ville} — {a.telephone}</Text>
</Pressable>
))}


    </ScrollView>
  );
}
