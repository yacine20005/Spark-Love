import { useNavigation } from '@react-navigation/native';
import { useI18n } from '../i18n';
import { EmptyState, Screen } from '../ui';

/** Shown in tabs that only make sense once both partners are linked. */
export function NeedsPartner({ body }: { body: string }) {
  const navigation = useNavigation();
  const { t } = useI18n();
  return (
    <Screen>
      <EmptyState
        icon="people-outline"
        title={t.link.needsPartnerTitle}
        body={body}
        action={{ title: t.common.linkYourPartner, onPress: () => navigation.navigate('Link') }}
      />
    </Screen>
  );
}
