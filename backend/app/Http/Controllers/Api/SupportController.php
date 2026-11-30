<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;use Illuminate\Http\Request;use Illuminate\Support\Facades\DB;
class SupportController extends Controller {public function index(Request $r){return DB::table('supports')->where('user_id',$r->user()->id)->latest()->get();}public function store(Request $r){$d=$r->validate(['subject'=>'required|string|max:200','message'=>'required|string']);return DB::table('supports')->insertGetId(['user_id'=>$r->user()->id,'subject'=>$d['subject'],'message'=>$d['message'],'status'=>'OUVERT','created_at'=>now(),'updated_at'=>now()]);}}
