import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.75.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const hederaAccountId = Deno.env.get('HEDERA_ACCOUNT_ID')!;
    const hederaPrivateKey = Deno.env.get('HEDERA_PRIVATE_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { submissionId } = await req.json();

    if (!submissionId) {
      throw new Error('Missing submissionId');
    }

    console.log('Processing Hedera submission for:', submissionId);

    // Fetch submission data
    const { data: submission, error: fetchError } = await supabase
      .from('submissions')
      .select(`
        *,
        farm:farms(name, location, size_hectares)
      `)
      .eq('id', submissionId)
      .single();

    if (fetchError || !submission) {
      throw new Error(`Failed to fetch submission: ${fetchError?.message}`);
    }

    // Log only non-sensitive submission info
    console.log('Processing submission:', submission.id);

    // Prepare message for Hedera HCS
    const hcsMessage = {
      submissionId: submission.id,
      farmId: submission.farm_id,
      farmName: submission.farm.name,
      farmLocation: submission.farm.location,
      farmSize: submission.farm.size_hectares,
      pesticideUse: submission.pesticide_use_kg_ha,
      waterSaved: submission.water_saved_liters,
      carbonOffset: submission.carbon_offset_tons,
      submissionDate: submission.submission_date,
      timestamp: new Date().toISOString(),
      type: 'sustainability_certification'
    };

    // HCS message prepared (sensitive data not logged)

    // Simulate Hedera HCS submission (actual implementation would use Hedera SDK)
    // For now, we'll create mock data that represents a successful Hedera transaction
    const mockHederaResponse = {
      consensusTimestamp: Date.now(),
      topicId: '0.0.123456', // Mock topic ID
      sequenceNumber: Math.floor(Math.random() * 100000),
      transactionHash: `0x${Array.from({ length: 64 }, () => 
        Math.floor(Math.random() * 16).toString(16)).join('')}`
    };

    console.log('Mock Hedera HCS response:', mockHederaResponse);

    // Simulate NFT minting (actual implementation would use Hedera Token Service)
    const mockNftResponse = {
      tokenId: '0.0.234567',
      serialNumber: Math.floor(Math.random() * 10000),
      transactionId: `${hederaAccountId}@${mockHederaResponse.consensusTimestamp}`
    };

    console.log('Mock NFT minting response:', mockNftResponse);

    // Update submission with Hedera data
    const { error: updateError } = await supabase
      .from('submissions')
      .update({
        hedera_topic_id: mockHederaResponse.topicId,
        hedera_timestamp: mockHederaResponse.consensusTimestamp,
        hedera_consensus_hash: mockHederaResponse.transactionHash,
        validation_status: 'verified'
      })
      .eq('id', submissionId);

    if (updateError) {
      console.error('Failed to update submission:', updateError);
      throw updateError;
    }

    console.log('Updated submission with Hedera data');

    // Update certification with NFT data
    const { error: certUpdateError } = await supabase
      .from('certifications')
      .update({
        nft_token_id: mockNftResponse.tokenId,
        nft_serial_number: mockNftResponse.serialNumber,
        is_active: true
      })
      .eq('submission_id', submissionId);

    if (certUpdateError) {
      console.error('Failed to update certification:', certUpdateError);
      throw certUpdateError;
    }

    console.log('Updated certification with NFT data');

    return new Response(
      JSON.stringify({
        success: true,
        hederaData: {
          topicId: mockHederaResponse.topicId,
          consensusTimestamp: mockHederaResponse.consensusTimestamp,
          transactionHash: mockHederaResponse.transactionHash,
          nftTokenId: mockNftResponse.tokenId,
          nftSerialNumber: mockNftResponse.serialNumber
        }
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    );

  } catch (error) {
    console.error('Error in hedera-submit function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ 
        success: false,
        error: errorMessage 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});
