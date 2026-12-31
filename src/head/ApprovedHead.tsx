import { UI_PLATFORM } from '@sudobility/ui';
import {
  Box,
  Card,
  CardContent,
  Heading,
  Image,
  Text,
} from '@sudobility/ui/components';
import { useTexts } from '../host';

const WEB = UI_PLATFORM === 'web';

export interface ApprovedHeadProps {
  /** The approved head's picture, as an image URL (a `data:` URL). */
  render: string;
}

/**
 * The 3D head the user approved: on the web a bordered row with what it is
 * for, on React Native a card with the picture and its name.
 */
export function ApprovedHead({ render }: ApprovedHeadProps) {
  const texts = useTexts().head;
  if (!WEB) {
    return (
      <Card>
        <CardContent>
          <Box className='flex flex-row items-center gap-3'>
            <Image
              src={render}
              alt={texts.approvedTitle}
              width={64}
              height={64}
              objectFit='cover'
              showLoader={false}
              rounded='md'
            />
            <Text size='sm'>{texts.approvedTitle}</Text>
          </Box>
        </CardContent>
      </Card>
    );
  }
  return (
    <Box className='flex flex-row items-center gap-3 rounded-lg border border-border p-3'>
      <Image
        src={render}
        alt={texts.approvedTitle}
        width={72}
        height={72}
        showLoader={false}
        rounded='md'
      />
      <Box>
        <Heading level={3} size='base' weight='semibold'>
          {texts.approvedTitle}
        </Heading>
        <Text as='p' size='sm' className='text-muted-foreground'>
          {texts.approvedDescription}
        </Text>
      </Box>
    </Box>
  );
}
